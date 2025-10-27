// DTOs for Market Overview APIs
export interface MarketOverviewResponse {
  total_stocks: number;
  advancing_stocks: number;
  declining_stocks: number;
  unchanged_stocks: number;
  market_cap: number;
  volume: number;
  top_gainers: {
    symbol: string;
    name: string;
    price: number;
    change_percent: number;
  }[];
  top_losers: {
    symbol: string;
    name: string;
    price: number;
    change_percent: number;
  }[];
  most_active: {
    symbol: string;
    name: string;
    volume: string;
    price: number;
  }[];
}

export interface MarketSectorsResponse {
  data: {
    sector: string;
    stock_count: number;
    avg_change: number;
    total_market_cap: number;
    top_stock: {
      symbol: string;
      name: string;
      price: number;
      change_percent: number;
    };
  }[];
}
