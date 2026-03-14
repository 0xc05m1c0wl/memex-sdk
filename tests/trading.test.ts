import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TradingResource } from '../src/resources/trading.js';
import type { HttpClient } from '../src/http.js';

function createMockHttp() {
  return {
    get: vi.fn().mockResolvedValue({}),
    post: vi.fn().mockResolvedValue({}),
    patch: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
    setAccessToken: vi.fn(),
  } as unknown as HttpClient;
}

describe('TradingResource', () => {
  let http: ReturnType<typeof createMockHttp>;
  let trading: TradingResource;

  beforeEach(() => {
    http = createMockHttp();
    trading = new TradingResource(http as HttpClient);
  });

  it('getMUsdPrice calls correct endpoint', async () => {
    await trading.getMUsdPrice();
    expect(http.get).toHaveBeenCalledWith('/api/service/public/price/getMUsdPrice');
  });

  it('getTokenPrice includes networkId and address', async () => {
    await trading.getTokenPrice(1, '0xABC123');
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/price/latest/1/0xABC123',
    );
  });

  it('getRank uses default params', async () => {
    await trading.getRank();
    expect(http.get).toHaveBeenCalledWith(
      '/api/leaderboard/public/rank/v2.1/getRank',
      {
        params: {
          order: 'desc',
          sortBy: 'tokenPriceNow',
          take: undefined,
          skip: undefined,
        },
      },
    );
  });

  it('getRank passes custom options', async () => {
    await trading.getRank({ sortBy: 'priceChange24h', order: 'asc', take: 50, skip: 10 });
    expect(http.get).toHaveBeenCalledWith(
      '/api/leaderboard/public/rank/v2.1/getRank',
      {
        params: {
          order: 'asc',
          sortBy: 'priceChange24h',
          take: 50,
          skip: 10,
        },
      },
    );
  });

  it('getBondingCurveStatus includes userId', async () => {
    await trading.getBondingCurveStatus(12345);
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/mrc-20/bonding-curve/status/12345',
    );
  });

  it('getCandlestick uses default timeFrame', async () => {
    await trading.getCandlestick(12345);
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/mrc-20/candle-stick/12345',
      { params: { timeFrame: 'H1' } },
    );
  });

  it('getCandlestick uses custom timeFrame', async () => {
    await trading.getCandlestick(12345, { timeFrame: 'D1' });
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/mrc-20/candle-stick/12345',
      { params: { timeFrame: 'D1' } },
    );
  });

  it('getOrderHistory passes pagination', async () => {
    await trading.getOrderHistory(12345, { take: 20, skip: 0 });
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/mrc-20/order-history/12345',
      { params: { take: 20, skip: 0 } },
    );
  });

  it('getTradeTotal calls correct endpoint', async () => {
    await trading.getTradeTotal();
    expect(http.get).toHaveBeenCalledWith('/api/service/public/boosts/trade/total');
  });

  it('getTraderRewards uses default order', async () => {
    await trading.getTraderRewards();
    expect(http.get).toHaveBeenCalledWith(
      '/api/service/public/boosts/trader/reward/list',
      { params: { order: 'desc' } },
    );
  });
});
