/** Detailed user profile */
export interface UserProfile {
  id: number;
  userName: string;
  userNameTag: string;
  displayName: string;
  profileImageUrl: string;
  bio: string;
  userType: 'GENERAL' | 'OFFICIAL' | string;
  followingCount: number;
  followerCount: number;
  isFollow: boolean;
  isPreOrdered: boolean;
  isCexListed: boolean;
  bondingCurveProgress: string;
  tokenAddress: string;
  tokenImageUrl: string;
  createdAt: string;
}

/** User asset holding */
export interface UserAsset {
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenImageUrl: string;
  balance: string;
  valueInM: string;
  valueInUsd: string;
}

/** User assets response */
export interface UserAssetsResponse {
  assets: UserAsset[];
  totalValueInM: string;
  totalValueInUsd: string;
}
