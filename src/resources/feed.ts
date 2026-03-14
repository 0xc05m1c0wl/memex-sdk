import type { HttpClient } from '../http.js';
import type {
  PaginationOptions,
  PaginatedResponse,
  Post,
  CreatePostData,
  AnnouncementOptions,
  SuccessResponse,
} from '../types/index.js';

export class FeedResource {
  constructor(private readonly http: HttpClient) {}

  /** Get AI-recommended feed */
  async getFeed(options?: PaginationOptions): Promise<PaginatedResponse<Post>> {
    return this.http.get<PaginatedResponse<Post>>(
      '/api/service/public/post/v3/feed',
      { params: { type: 'AI', cursor: options?.cursor, limit: options?.limit } },
    );
  }

  /** Get latest posts (chronological) */
  async getLatest(options?: PaginationOptions): Promise<PaginatedResponse<Post>> {
    return this.http.get<PaginatedResponse<Post>>(
      '/api/service/public/post/v3/latest',
      { params: { cursor: options?.cursor, limit: options?.limit } },
    );
  }

  /** Get following feed (auth required) */
  async getFollowing(options?: PaginationOptions): Promise<PaginatedResponse<Post>> {
    return this.http.get<PaginatedResponse<Post>>(
      '/api/service/public/post/v3/follow',
      { params: { cursor: options?.cursor, limit: options?.limit } },
    );
  }

  /** Get posts from a specific user */
  async getUserPosts(
    userId: number,
    options?: PaginationOptions,
  ): Promise<PaginatedResponse<Post>> {
    return this.http.get<PaginatedResponse<Post>>(
      `/api/service/public/post/v3/user/${userId}`,
      { params: { cursor: options?.cursor, limit: options?.limit } },
    );
  }

  /** Get announcements */
  async getAnnouncements(options?: AnnouncementOptions): Promise<Post[]> {
    return this.http.get<Post[]>('/api/service/public/post/announcements', {
      params: {
        orderBy: options?.orderBy ?? 'desc',
        filter: options?.filter ?? 'active',
      },
    });
  }

  /** Create a new post (auth required) */
  async createPost(data: CreatePostData): Promise<SuccessResponse> {
    return this.http.post<SuccessResponse>('/api/service/public/post', {
      body: {
        contentsType: 'POST',
        body: data.body,
        parentId: data.parentId ?? null,
        prevId: data.prevId ?? null,
      },
    });
  }
}
