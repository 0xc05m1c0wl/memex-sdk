import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SocialResource } from '../src/resources/social.js';
import type { HttpClient } from '../src/http.js';

function createMockHttp() {
  return {
    get: vi.fn().mockResolvedValue([]),
    post: vi.fn().mockResolvedValue({ isSuccess: true, state: 'CREATED' }),
    patch: vi.fn().mockResolvedValue({ isSuccess: true }),
    delete: vi.fn().mockResolvedValue({}),
    setAccessToken: vi.fn(),
  } as unknown as HttpClient;
}

describe('SocialResource', () => {
  let http: ReturnType<typeof createMockHttp>;
  let social: SocialResource;

  beforeEach(() => {
    http = createMockHttp();
    social = new SocialResource(http as HttpClient);
  });

  it('like calls PATCH with postId', async () => {
    await social.like(327728);

    expect(http.patch).toHaveBeenCalledWith(
      '/api/service/public/post/327728/like',
    );
  });

  it('repost calls POST with postId', async () => {
    await social.repost(327728);

    expect(http.post).toHaveBeenCalledWith(
      '/api/service/public/post/327728',
    );
  });

  it('follow calls PATCH with username and tag', async () => {
    await social.follow('MemeX', 'Official');

    expect(http.patch).toHaveBeenCalledWith(
      '/api/service/public/user/info/v3/MemeX/Official/relation',
    );
  });

  it('getNotifications passes pagination', async () => {
    await social.getNotifications({ take: 20, skip: 0 });

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/notification',
      { params: { take: 20, skip: 0 } },
    );
  });

  it('getNotificationCount extracts count', async () => {
    (http.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ count: 5 });
    const count = await social.getNotificationCount();

    expect(count).toBe(5);
    expect(http.get).toHaveBeenCalledWith('/api/service/public/notification/count');
  });

  it('search passes query param', async () => {
    await social.search('pepe');

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/search',
      { params: { search: 'pepe' } },
    );
  });

  it('searchPosts passes query and pagination', async () => {
    await social.searchPosts('memex', { take: 10, cursor: 5 });

    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/search/post',
      { params: { search: 'memex', take: 10, cursor: 5 } },
    );
  });
});
