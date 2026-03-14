import type { HttpClient } from '../http.js';
import type {
  OffsetPaginationOptions,
  SuccessResponse,
} from '../types/index.js';

/** Search result item */
export interface SearchResult {
  users: SearchUser[];
  tokens: SearchToken[];
}

export interface SearchUser {
  userName: string;
  userNameTag: string;
  displayName: string;
  profileImageUrl: string;
}

export interface SearchToken {
  tokenName: string;
  tokenSymbol: string;
  tokenImageUrl: string;
  userName: string;
  userNameTag: string;
}

/** Post search options */
export interface SearchPostOptions {
  take?: number;
  cursor?: number;
}

export class SocialResource {
  constructor(private readonly http: HttpClient) {}

  /** Toggle like on a post (auth required) */
  async like(postId: number): Promise<SuccessResponse> {
    return this.http.patch<SuccessResponse>(
      `/api/service/public/post/${postId}/like`,
    );
  }

  /** Repost a post (auth required) */
  async repost(postId: number): Promise<SuccessResponse> {
    return this.http.post<SuccessResponse>(
      `/api/service/public/post/${postId}`,
    );
  }

  /** Follow/unfollow a user (auth required) */
  async follow(username: string, tag: string): Promise<SuccessResponse> {
    return this.http.patch<SuccessResponse>(
      `/api/service/public/user/info/v3/${encodeURIComponent(username)}/${encodeURIComponent(tag)}/relation`,
    );
  }

  /** Get notifications (auth required) */
  async getNotifications<T = unknown>(
    options?: OffsetPaginationOptions,
  ): Promise<T[]> {
    return this.http.get<T[]>('/api/service/public/notification', {
      params: { take: options?.take, skip: options?.skip },
    });
  }

  /** Get unread notification count (auth required) */
  async getNotificationCount(): Promise<number> {
    const result = await this.http.get<{ count: number }>(
      '/api/service/public/notification/count',
    );
    return result.count;
  }

  /** Search users and tokens (auth required) */
  async search(query: string): Promise<SearchResult> {
    return this.http.get<SearchResult>('/api/service/public/search', {
      params: { search: query },
    });
  }

  /** Search posts (auth required) */
  async searchPosts<T = unknown>(
    query: string,
    options?: SearchPostOptions,
  ): Promise<T[]> {
    return this.http.get<T[]>('/api/service/public/search/post', {
      params: { search: query, take: options?.take, cursor: options?.cursor },
    });
  }
}
