/** Creator reward leaderboard entry */
export interface CreatorReward {
  rank: number;
  creatorId: number;
  displayName: string;
  userName: string;
  userNameTag: string;
  profileImageUrl: string;
  totalRewardM: number;
  totalRewardUsd: number;
  feeBeforeM: number;
  feeAfterM: number;
  traderTokenCount: number;
}

/** Creator reward leaderboard response */
export interface CreatorLeaderboardResponse {
  data: CreatorReward[];
  total: number;
  lastUpdatedAt: string;
}

/** Social leaderboard entry (treemap) */
export interface SocialLeaderboardEntry {
  userId: number;
  userName: string;
  userNameTag: string;
  displayName: string;
  profileImageUrl: string;
  score: number;
  rank: number;
}

/** XP Point info */
export interface XPoint {
  xPoint: number;
  level: number;
  nextLevelXPoint: number;
}

/** Reward info */
export interface RewardInfo {
  totalRewardM: number;
  totalRewardUsd: number;
  claimableM: number;
  claimedM: number;
}
