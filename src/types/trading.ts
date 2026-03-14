/** $M token USD price info */
export interface MUsdPrice {
  name: string;
  symbol: string;
  priceUsd: string;
  price24hAgo: string;
  percentChange24h: string;
  timeWindow24hAgo: string;
  timestamp: string;
}

/** Real-time token price */
export interface TokenPrice {
  tokenAddress: string;
  networkId: number;
  priceInM: string;
  priceInUsd: string;
  timestamp: string;
}

/** Token user info (in leaderboard) */
export interface TokenUser {
  id: number;
  profileImageUrl: string;
  tokenImageUrl: string;
  userName: string;
  userNameTag: string;
  displayName: string;
}

/** Token rank entry */
export interface TokenRank {
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenPriceNow: string;
  tokenUsdPriceNow: string;
  tokenUsdPrice24hChange: number;
  tokenUsdPrice24hChangePercent: number;
  isCexListed: boolean;
  age: string;
  transactions: number;
  volume: number;
  holder: number;
  bondingCurveProgress: number;
  isTargetPriceReached: boolean;
  user: TokenUser;
}

/** Options for querying token rank */
export interface RankOptions {
  order?: 'desc' | 'asc';
  sortBy?: 'tokenPriceNow' | 'priceChange24h' | 'marketCap' | string;
  take?: number;
  skip?: number;
}

/** Token rank response */
export interface RankResponse {
  data: TokenRank[];
  hasNextPage: boolean;
  rankUpdatedAt: string;
}

/** Bonding curve status */
export interface BondingCurveStatus {
  userId: number;
  progress: number;
  isTargetPriceReached: boolean;
  currentPrice: string;
  targetPrice: string;
}

/** Single candlestick data point */
export interface Candlestick {
  timestamp: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}

/** Options for candlestick query */
export interface CandlestickOptions {
  timeFrame?: 'H1' | 'D1' | string;
}

/** Order history entry */
export interface OrderHistoryEntry {
  id: number;
  type: 'BUY' | 'SELL' | string;
  amount: string;
  price: string;
  totalValue: string;
  timestamp: string;
}

/** Options for trader rewards */
export interface TraderRewardOptions {
  order?: 'desc' | 'asc';
}
