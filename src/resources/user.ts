import type { HttpClient } from '../http.js';
import type { UserProfile, UserAssetsResponse } from '../types/index.js';

export class UserResource {
  constructor(private readonly http: HttpClient) {}

  /** Get current authenticated user info (auth required) */
  async me(): Promise<UserProfile> {
    return this.http.get<UserProfile>('/api/service/public/user/info');
  }

  /** Get a user's public profile */
  async getProfile(username: string, tag: string): Promise<UserProfile> {
    return this.http.get<UserProfile>(
      `/api/service/public/user/info/v4/${encodeURIComponent(username)}/${encodeURIComponent(tag)}`,
    );
  }

  /** Get a user's assets (auth required) */
  async getAssets(username: string, tag: string): Promise<UserAssetsResponse> {
    return this.http.get<UserAssetsResponse>(
      `/api/service/public/user/info/${encodeURIComponent(username)}/${encodeURIComponent(tag)}/assets`,
    );
  }
}
