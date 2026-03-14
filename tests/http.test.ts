import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpClient } from '../src/http.js';
import {
  MemexAbortError,
  MemexAuthError,
  MemexResponseParseError,
} from '../src/errors.js';

function mockResponse(status: number, body: unknown = {}): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body)),
  } as Response;
}

function createAbortableFetch(): typeof fetch {
  return vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
    return new Promise((_, reject) => {
      const signal = init?.signal;
      if (!signal) return;

      if (signal.aborted) {
        reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
        return;
      }

      signal.addEventListener(
        'abort',
        () => {
          reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
        },
        { once: true },
      );
    });
  }) as typeof fetch;
}

describe('HttpClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should make GET request with correct URL', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, { data: 'test' }),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    const result = await client.get('/api/test');

    expect(fetchSpy).toHaveBeenCalledOnce();
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe('https://example.com/api/test');
    expect(init?.method).toBe('GET');
    expect(result).toEqual({ data: 'test' });
  });

  it('should append query parameters', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, []),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    await client.get('/api/test', { params: { cursor: 10, limit: 20 } });

    const [url] = fetchSpy.mock.calls[0]!;
    expect(url).toContain('cursor=10');
    expect(url).toContain('limit=20');
  });

  it('should skip undefined params', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, []),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    await client.get('/api/test', { params: { cursor: undefined, limit: 5 } });

    const [url] = fetchSpy.mock.calls[0]!;
    expect(url).not.toContain('cursor');
    expect(url).toContain('limit=5');
  });

  it('should include Authorization header when token is set', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, {}),
    );

    const client = new HttpClient({
      baseUrl: 'https://example.com',
      accessToken: 'abc123',
    });
    await client.get('/api/test');

    const [, init] = fetchSpy.mock.calls[0]!;
    expect((init?.headers as Record<string, string>)['Authorization']).toBe(
      'Bearer abc123',
    );
  });

  it('should NOT include Authorization header when no token', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, {}),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    await client.get('/api/test');

    const [, init] = fetchSpy.mock.calls[0]!;
    expect((init?.headers as Record<string, string>)['Authorization']).toBeUndefined();
  });

  it('should add Content-Type header only when a body is present', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(201, { isSuccess: true }),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    await client.post('/api/test', { body: { name: 'hello' } });

    const [, init] = fetchSpy.mock.calls[0]!;
    expect((init?.headers as Record<string, string>)['Content-Type']).toBe(
      'application/json',
    );
  });

  it('should send JSON body on POST', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(201, { isSuccess: true }),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    await client.post('/api/test', { body: { name: 'hello' } });

    const [, init] = fetchSpy.mock.calls[0]!;
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(JSON.stringify({ name: 'hello' }));
  });

  it('should throw MemexAuthError on 401', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(401, 'Unauthorized'),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    await expect(client.get('/api/test')).rejects.toThrow(MemexAuthError);
  });

  it('should throw MemexApiError on 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(404, 'Not Found'),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    await expect(client.get('/api/test')).rejects.toMatchObject({
      name: 'MemexApiError',
      status: 404,
    });
  });

  it('should retry on 5xx and succeed', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(mockResponse(503, 'Service Unavailable'))
      .mockResolvedValueOnce(mockResponse(200, { data: 'ok' }));

    const client = new HttpClient({
      baseUrl: 'https://example.com',
      maxRetries: 3,
    });
    const result = await client.get('/api/test');

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ data: 'ok' });
  });

  it('should throw after max retries on 5xx', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(500, 'Internal Server Error'),
    );

    const client = new HttpClient({
      baseUrl: 'https://example.com',
      maxRetries: 2,
    });

    await expect(client.get('/api/test')).rejects.toMatchObject({
      name: 'MemexApiError',
      status: 500,
    });
  });

  it('should update token via setAccessToken', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, {}),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com' });
    client.setAccessToken('newtoken');
    await client.get('/api/test');

    const [, init] = fetchSpy.mock.calls[0]!;
    expect((init?.headers as Record<string, string>)['Authorization']).toBe(
      'Bearer newtoken',
    );
  });

  it('should wrap transport errors in MemexTransportError', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'));

    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    await expect(client.get('/api/test')).rejects.toMatchObject({
      name: 'MemexTransportError',
      cause: expect.any(TypeError),
    });
  });

  it('should throw MemexTimeoutError when the request exceeds timeout', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementation(createAbortableFetch());

    const client = new HttpClient({
      baseUrl: 'https://example.com',
      maxRetries: 0,
      timeoutMs: 50,
    });

    const request = client.get('/api/test');
    const assertion = expect(request).rejects.toMatchObject({
      name: 'MemexTimeoutError',
      timeoutMs: 50,
    });
    await vi.advanceTimersByTimeAsync(50);

    await assertion;
  });

  it('should throw MemexAbortError when the caller aborts the request', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(createAbortableFetch());

    const controller = new AbortController();
    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    const request = client.get('/api/test', { signal: controller.signal });
    controller.abort();

    await expect(request).rejects.toBeInstanceOf(MemexAbortError);
  });

  it('should throw MemexResponseParseError for malformed JSON success responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(200, '{invalid-json'),
    );

    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    await expect(client.get('/api/test')).rejects.toBeInstanceOf(MemexResponseParseError);
  });

  it('should allow empty success responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse(204, ''));

    const client = new HttpClient({ baseUrl: 'https://example.com', maxRetries: 0 });

    await expect(client.delete('/api/test')).resolves.toBeUndefined();
  });
});
