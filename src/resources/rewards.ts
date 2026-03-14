import type { HttpClient } from '../http.js';
import type {
  CreatorLeaderboardResponse,
  CreatorReward,
  SocialLeaderboardEntry,
  XPoint,
  RewardInfo,
} from '../types/index.js';

export class RewardsResource {
  constructor(private readonly http: HttpClient) {}

  /** Get creator rewards leaderboard */
  async getCreatorLeaderboard(): Promise<CreatorLeaderboardResponse> {
    return this.http.get<CreatorLeaderboardResponse>(
      '/api/service/public/retroactive-reward/leaderboard',
    );
  }

  /** Get current user's creator reward rank (auth required) */
  async getMyCreatorRank(): Promise<CreatorReward> {
    return this.http.get<CreatorReward>(
      '/api/service/public/retroactive-reward/my-rank',
    );
  }

  /** Get social leaderboard (treemap data) */
  async getSocialLeaderboard(): Promise<SocialLeaderboardEntry[]> {
    return this.http.get<SocialLeaderboardEntry[]>(
      '/api/service/public/social-reward/leaderboard/treemap',
    );
  }

  /** Get XP point info (auth required) */
  async getXPoint(): Promise<XPoint> {
    return this.http.get<XPoint>('/api/service/public/point/xPoint');
  }

  /** Get reward info (auth required) */
  async getReward(): Promise<RewardInfo> {
    return this.http.get<RewardInfo>('/api/service/public/point/reward');
  }
}
