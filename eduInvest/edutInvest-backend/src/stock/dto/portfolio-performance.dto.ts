import { IsOptional, IsString, IsEnum } from 'class-validator';

export enum PerformancePeriod {
  ONE_DAY = '1d',
  ONE_WEEK = '1w',
  ONE_MONTH = '1m',
  THREE_MONTHS = '3m',
  SIX_MONTHS = '6m',
  ONE_YEAR = '1y',
}

export class GetPortfolioPerformanceDto {
  @IsOptional()
  @IsEnum(PerformancePeriod)
  period?: PerformancePeriod;

  @IsOptional()
  @IsString()
  from?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  to?: string; // YYYY-MM-DD
}

export interface PortfolioPerformanceResponse {
  data: {
    date: string;
    portfolio_value: number;
    profit_loss: number;
    profit_percent: number;
    cash_balance: number;
  }[];
  summary: {
    total_return: number;
    annualized_return: number;
    volatility: number;
    sharpe_ratio: number;
    max_drawdown: number;
  };
}

export interface RiskAnalysisResponse {
  risk_level: 'low' | 'medium' | 'high';
  diversification_score: number; // 0-100
  liquidity_score: number; // 0-100
  concentration_risk: {
    top_5_holdings_percent: number;
    sector_concentration: {
      [sector: string]: number;
    };
  };
  recommendations: string[];
}
