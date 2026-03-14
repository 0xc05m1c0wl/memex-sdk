import {
  MemexAbortError,
  MemexApiError,
  MemexAuthError,
  MemexResponseParseError,
  MemexTimeoutError,
  MemexTransportError,
} from './errors.js';

export interface HttpClientOptions {
  baseUrl?: string;
  accessToken?: string;
  maxRetries?: number;
  timeoutMs?: number;
}

export interface RequestOptions {
  params?: Record<string, string | number | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

const DEFAULT_BASE_URL = 'https://app.memex.xyz';
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_TIMEOUT_MS = 15_000;
const RETRY_BASE_DELAY_MS = 500;

interface RequestSignalState {
  signal?: AbortSignal;
  cleanup: () => void;
  timedOut: boolean;
  abortedByCaller: boolean;
}

export class HttpClient {
  private readonly baseUrl: string;
  private accessToken?: string;
  private readonly maxRetries: number;
  private readonly timeoutMs: number;

  constructor(options: HttpClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? DEFAULT_BASE_URL;
    this.accessToken = options.accessToken;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  /** Update the access token (e.g., after refresh) */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /** Perform a GET request */
  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, options);
  }

  /** Perform a POST request */
  async post<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, options);
  }

  /** Perform a PATCH request */
  async patch<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', path, options);
  }

  /** Perform a DELETE request */
  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, options);
  }

  /** Core request method with retry logic */
  private async request<T>(
    method: string,
    path: string,
    options?: RequestOptions,
  ): Promise<T> {
    const url = this.buildUrl(path, options?.params);
    const headers = this.buildHeaders(options?.body, options?.headers);
    const timeoutMs = options?.timeoutMs ?? this.timeoutMs;

    let lastError: MemexApiError | MemexTransportError | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      if (attempt > 0) {
        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, attempt - 1);
        await this.sleep(delay);
      }

      const requestSignal = this.createRequestSignal(options?.signal, timeoutMs);

      try {
        const response = await fetch(url, {
          method,
          headers,
          body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
          signal: requestSignal.signal,
        });

        if (response.ok) {
          return await this.parseResponse<T>(response);
        }

        const errorBody = await response.text();

        // 401 → MemexAuthError (no retry)
        if (response.status === 401) {
          throw new MemexAuthError(errorBody);
        }

        // 4xx → MemexApiError (no retry)
        if (response.status >= 400 && response.status < 500) {
          throw new MemexApiError(response.status, errorBody);
        }

        // 5xx → retry
        lastError = new MemexApiError(response.status, errorBody);
      } catch (error) {
        if (error instanceof MemexAuthError || error instanceof MemexApiError) {
          throw error;
        }

        const mappedError = this.mapRequestError(error, requestSignal, timeoutMs);
        if (mappedError) {
          throw mappedError;
        }
      } finally {
        requestSignal.cleanup();
      }
    }

    // All retries exhausted
    throw lastError!;
  }

  private buildUrl(
    path: string,
    params?: Record<string, string | number | undefined>,
  ): string {
    const url = new URL(path, this.baseUrl);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  private async parseResponse<T>(response: Response): Promise<T> {
    const text = await response.text();
    if (!text) return undefined as T;

    try {
      return JSON.parse(text) as T;
    } catch (error) {
      throw new MemexResponseParseError(response.status, text, { cause: error });
    }
  }

  private buildHeaders(
    body: unknown,
    extra?: Record<string, string>,
  ): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...extra,
    };

    if (body !== undefined && headers['Content-Type'] === undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  private createRequestSignal(
    externalSignal: AbortSignal | undefined,
    timeoutMs: number,
  ): RequestSignalState {
    const state: RequestSignalState = {
      signal: externalSignal,
      cleanup: () => {},
      timedOut: false,
      abortedByCaller: false,
    };

    if (!externalSignal && timeoutMs <= 0) {
      return state;
    }

    const controller = new AbortController();
    const cleanupCallbacks: Array<() => void> = [];

    const abortFromCaller = () => {
      state.abortedByCaller = true;
      if (!controller.signal.aborted) {
        controller.abort();
      }
    };

    if (externalSignal) {
      state.signal = controller.signal;

      if (externalSignal.aborted) {
        abortFromCaller();
      } else {
        externalSignal.addEventListener('abort', abortFromCaller, { once: true });
        cleanupCallbacks.push(() => {
          externalSignal.removeEventListener('abort', abortFromCaller);
        });
      }
    } else {
      state.signal = controller.signal;
    }

    if (timeoutMs > 0) {
      const timeout = setTimeout(() => {
        state.timedOut = true;
        if (!controller.signal.aborted) {
          controller.abort();
        }
      }, timeoutMs);

      cleanupCallbacks.push(() => {
        clearTimeout(timeout);
      });
    }

    state.cleanup = () => {
      for (const cleanup of cleanupCallbacks) {
        cleanup();
      }
    };

    return state;
  }

  private mapRequestError(
    error: unknown,
    requestSignal: RequestSignalState,
    timeoutMs: number,
  ): MemexAbortError | MemexResponseParseError | MemexTimeoutError | MemexTransportError | undefined {
    if (error instanceof MemexResponseParseError) {
      return error;
    }

    if (requestSignal.timedOut) {
      return new MemexTimeoutError(timeoutMs, { cause: error });
    }

    if (requestSignal.abortedByCaller) {
      return new MemexAbortError(undefined, { cause: error });
    }

    if (error instanceof MemexTransportError) {
      return error;
    }

    if (error instanceof Error) {
      return new MemexTransportError('MemeX request failed before receiving a response', {
        cause: error,
      });
    }

    return new MemexTransportError('MemeX request failed before receiving a response', {
      cause: error,
    });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
