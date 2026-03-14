// Main client
export { MemexClient, type MemexClientOptions } from './client.js';

// Errors
export {
  MemexError,
  MemexApiError,
  MemexAuthError,
  MemexTransportError,
  MemexTimeoutError,
  MemexAbortError,
  MemexResponseParseError,
} from './errors.js';

// HTTP (for advanced usage)
export { HttpClient, type HttpClientOptions, type RequestOptions } from './http.js';

// All types
export type {
  // Common
  PaginationOptions,
  OffsetPaginationOptions,
  PaginatedResponse,
  OffsetPaginatedResponse,
  SuccessResponse,
  // Post
  BodySegment,
  UserSummary,
  SocialMeta,
  PostMeta,
  Post,
  CreatePostData,
  AnnouncementOptions,
  // User
  UserProfile,
  UserAsset,
  UserAssetsResponse,
  // Trading
  MUsdPrice,
  TokenPrice,
  TokenUser,
  TokenRank,
  RankOptions,
  RankResponse,
  BondingCurveStatus,
  Candlestick,
  CandlestickOptions,
  OrderHistoryEntry,
  TraderRewardOptions,
  // Rewards
  CreatorReward,
  CreatorLeaderboardResponse,
  SocialLeaderboardEntry,
  XPoint,
  RewardInfo,
} from './types/index.js';

// Resource classes (for advanced usage / testing)
export { FeedResource } from './resources/feed.js';
export { SocialResource, type SearchResult, type SearchUser, type SearchToken, type SearchPostOptions } from './resources/social.js';
export { UserResource } from './resources/user.js';
export { TradingResource } from './resources/trading.js';
export { RewardsResource } from './resources/rewards.js';
