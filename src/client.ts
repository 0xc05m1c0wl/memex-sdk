import { HttpClient } from './http.js';
import { FeedResource } from './resources/feed.js';
import { SocialResource } from './resources/social.js';
import { UserResource } from './resources/user.js';
import { TradingResource } from './resources/trading.js';
import { RewardsResource } from './resources/rewards.js';

export interface MemexClientOptions {
  /** JWT access token for authenticated API calls */
  accessToken?: string;
  /** Custom base URL (defaults to https://app.memex.xyz) */
  baseUrl?: string;
  /** Max retry attempts for 5xx errors (defaults to 3) */
  maxRetries?: number;
  /** Default request timeout in milliseconds (defaults to 15000) */
  timeoutMs?: number;
}

export class MemexClient {
  private readonly http: HttpClient;

  /** Feed APIs — browse posts, create posts */
  public readonly feed: FeedResource;
  /** Social APIs — like, repost, follow, notifications, search */
  public readonly social: SocialResource;
  /** User APIs — profile, assets */
  public readonly user: UserResource;
  /** Trading APIs — prices, leaderboard, charts, orders */
  public readonly trading: TradingResource;
  /** Rewards APIs — creator/social leaderboard, XP, rewards */
  public readonly rewards: RewardsResource;

  constructor(options: MemexClientOptions = {}) {
    this.http = new HttpClient({
      baseUrl: options.baseUrl,
      accessToken: options.accessToken,
      maxRetries: options.maxRetries,
      timeoutMs: options.timeoutMs,
    });

    this.feed = new FeedResource(this.http);
    this.social = new SocialResource(this.http);
    this.user = new UserResource(this.http);
    this.trading = new TradingResource(this.http);
    this.rewards = new RewardsResource(this.http);
  }

  /** Update the access token (e.g., after a refresh) */
  setAccessToken(token: string): void {
    this.http.setAccessToken(token);
  }
}
