import type { HttpClient } from '../http.js';
import type {
  MUsdPrice,
  TokenPrice,
  RankOptions,
  RankResponse,
  BondingCurveStatus,
  Candlestick,
  CandlestickOptions,
  OrderHistoryEntry,
  OffsetPaginationOptions,
  TraderRewardOptions,
} from '../types/index.js';

export class TradingResource {
  constructor(private readonly http: HttpClient) {}

  /** Get $M token USD price */
  async getMUsdPrice(): Promise<MUsdPrice> {
    return this.http.get<MUsdPrice>('/api/service/public/price/getMUsdPrice');
  }

  /** Get real-time price for a specific token */
  async getTokenPrice(networkId: number, tokenAddress: string): Promise<TokenPrice> {
    return this.http.get<TokenPrice>(
      `/api/service/public/price/latest/${networkId}/${encodeURIComponent(tokenAddress)}`,
    );
  }

  /** Get token ranking leaderboard */
  async getRank(options?: RankOptions): Promise<RankResponse> {
    return this.http.get<RankResponse>(
      '/api/leaderboard/public/rank/v2.1/getRank',
      {
        params: {
          order: options?.order ?? 'desc',
          sortBy: options?.sortBy ?? 'tokenPriceNow',
          take: options?.take,
          skip: options?.skip,
        },
      },
    );
  }

  /** Get bonding curve status for a token */
  async getBondingCurveStatus(userId: number): Promise<BondingCurveStatus> {
    return this.http.get<BondingCurveStatus>(
      `/api/service/public/mrc-20/bonding-curve/status/${userId}`,
    );
  }

  /** Get candlestick chart data */
  async getCandlestick(
    userId: number,
    options?: CandlestickOptions,
  ): Promise<Candlestick[]> {
    return this.http.get<Candlestick[]>(
      `/api/service/public/mrc-20/candle-stick/${userId}`,
      { params: { timeFrame: options?.timeFrame ?? 'H1' } },
    );
  }

  /** Get order history for a token (auth required) */
  async getOrderHistory(
    userId: number,
    options?: OffsetPaginationOptions,
  ): Promise<OrderHistoryEntry[]> {
    return this.http.get<OrderHistoryEntry[]>(
      `/api/service/public/mrc-20/order-history/${userId}`,
      { params: { take: options?.take, skip: options?.skip } },
    );
  }

  /** Get total trade boost rewards (auth required) */
  async getTradeTotal<T = unknown>(): Promise<T> {
    return this.http.get<T>('/api/service/public/boosts/trade/total');
  }

  /** Get trader reward list (auth required) */
  async getTraderRewards<T = unknown>(options?: TraderRewardOptions): Promise<T[]> {
    return this.http.get<T[]>('/api/service/public/boosts/trader/reward/list', {
      params: { order: options?.order ?? 'desc' },
    });
  }
}
