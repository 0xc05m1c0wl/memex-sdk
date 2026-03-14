import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FeedResource } from '../src/resources/feed.js';
import type { HttpClient } from '../src/http.js';

function createMockHttp() {
  return {
    get: vi.fn().mockResolvedValue({ contents: [], nextCursor: null }),
    post: vi.fn().mockResolvedValue({ isSuccess: true }),
    patch: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
    setAccessToken: vi.fn(),
  } as unknown as HttpClient;
}

describe('FeedResource', () => {
  let http: ReturnType<typeof createMockHttp>;
  let feed: FeedResource;

  beforeEach(() => {
    http = createMockHttp();
    feed = new FeedResource(http as HttpClient);
  });

  it('getFeed calls correct endpoint with defaults', async () => {
    await feed.getFeed();

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/v3/feed',
      { params: { type: 'AI', cursor: undefined, limit: undefined } },
    );
  });

  it('getFeed passes pagination options', async () => {
    await feed.getFeed({ cursor: 100, limit: 10 });

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/v3/feed',
      { params: { type: 'AI', cursor: 100, limit: 10 } },
    );
  });

  it('getLatest calls correct endpoint', async () => {
    await feed.getLatest({ limit: 5 });

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/v3/latest',
      { params: { cursor: undefined, limit: 5 } },
    );
  });

  it('getFollowing calls correct endpoint', async () => {
    await feed.getFollowing();

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/v3/follow',
      { params: { cursor: undefined, limit: undefined } },
    );
  });

  it('getUserPosts includes userId in path', async () => {
    await feed.getUserPosts(12345, { limit: 20 });

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/v3/user/12345',
      { params: { cursor: undefined, limit: 20 } },
    );
  });

  it('getAnnouncements uses default params', async () => {
    await feed.getAnnouncements();

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/post/announcements',
      { params: { orderBy: 'desc', filter: 'active' } },
    );
  });

  it('createPost sends correct body', async () => {
    const body = [{ type: 'text' as const, value: 'Hello MemeX!' }];
    await feed.createPost({ body });

    expect(http.post).toHaveBeenCalledWith(
      '/api/service/public/post',
      {
        body: {
          contentsType: 'POST',
          body,
          parentId: null,
          prevId: null,
        },
      },
    );
  });
});
