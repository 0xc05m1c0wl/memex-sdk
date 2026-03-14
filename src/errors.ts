/** Base error class for all MemeX SDK errors */
export class MemexError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'MemexError';
  }
}

/** HTTP API error (non-2xx response) */
export class MemexApiError extends MemexError {
  public readonly status: number;
  public readonly body: string;

  constructor(status: number, body: string) {
    super(`MemeX API error ${status}: ${body}`);
    this.name = 'MemexApiError';
    this.status = status;
    this.body = body;
  }
}

/** Authentication error (401 Unauthorized) */
export class MemexAuthError extends MemexApiError {
  constructor(body: string) {
    super(401, body);
    this.name = 'MemexAuthError';
  }
}

/** Transport error raised before an HTTP response is received */
export class MemexTransportError extends MemexError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'MemexTransportError';
  }
}

/** Request timeout error */
export class MemexTimeoutError extends MemexTransportError {
  public readonly timeoutMs: number;

  constructor(timeoutMs: number, options?: ErrorOptions) {
    super(`MemeX request timed out after ${timeoutMs}ms`, options);
    this.name = 'MemexTimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

/** Request abort error */
export class MemexAbortError extends MemexTransportError {
  constructor(message = 'MemeX request was aborted', options?: ErrorOptions) {
    super(message, options);
    this.name = 'MemexAbortError';
  }
}

/** Successful response could not be parsed */
export class MemexResponseParseError extends MemexError {
  public readonly status: number;
  public readonly body: string;

  constructor(status: number, body: string, options?: ErrorOptions) {
    super(`MemeX response parse error ${status}: invalid JSON response body`, options);
    this.name = 'MemexResponseParseError';
    this.status = status;
    this.body = body;
  }
}
