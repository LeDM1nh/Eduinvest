import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, OneToOne } from 'typeorm';
import { StockPrice } from './stock-price.entity';
import { UserPortfolio } from './user-portfolio.entity';
import { Transaction } from './transaction.entity';
import { StockNews } from './stock-news.entity';
import { AnalystRating } from './analyst-rating.entity';
import { StockFinancials } from './stock-financials.entity';
import { StockCompanyInfo } from './stock-company-info.entity';
import { StockLeadership } from './stock-leadership.entity';
import { StockShareholders } from './stock-shareholders.entity';
import { StockInsiderTrading } from './stock-insider-trading.entity';
import { StockCompanyHistory } from './stock-company-history.entity';

@Entity('stocks')
export class Stock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 10 })
  symbol: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  currentPrice: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  changePercent: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  changeAmount: number;

  @Column({ length: 20, nullable: true })
  volume: string;

  @Column({ type: 'bigint', nullable: true })
  marketCap: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  peRatio: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  pbRatio: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  eps: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  roe: number;

  @Column({ length: 100, nullable: true })
  sector: string;

  @Column({ length: 100, nullable: true })
  industry: string;

  @Column({ length: 10, default: 'HOSE' })
  exchange: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  high52w: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  low52w: number;

  @Column({ length: 20, nullable: true })
  avgVolume: string;

  @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true })
  beta: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  dividend: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  dividendYield: number;

  @Column({ type: 'bigint', nullable: true })
  sharesOutstanding: number;

  @Column({ type: 'bigint', nullable: true })
  floatShares: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  insiderOwnership: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  institutionalOwnership: number;

  // Technical Analysis Fields
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  rsi14: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  macdValue: number;

  @Column({ length: 10, nullable: true })
  macdSignal: string; // 'positive' | 'negative'

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ma20: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ma50: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ma200: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  supportLevel: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  resistanceLevel: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  volatility: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  priceTarget: number;

  @Column({ length: 10, nullable: true })
  analystConsensus: string; // 'buy' | 'hold' | 'sell'

  @Column({ length: 20, nullable: true })
  marketStatus: string; // 'open' | 'closed' | 'pre_market' | 'after_hours'

  @Column({ type: 'date', nullable: true })
  nextEarningsDate: Date;

  @Column({ type: 'date', nullable: true })
  exDividendDate: Date;

  @Column({ type: 'date', nullable: true })
  dividendPaymentDate: Date;

  @Column({ default: true })
  isActive: boolean;

  // Case Study Management Fields
  // Admin-set annual price movement percentage (positive = increase, negative = decrease)
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  annualPriceChangePercent: number;

  // Admin's reasoning for the price movement
  @Column({ type: 'text', nullable: true })
  adminReasoning: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => StockPrice, stockPrice => stockPrice.stock)
  stockPrices: StockPrice[];

  @OneToMany(() => UserPortfolio, portfolio => portfolio.stock)
  portfolios: UserPortfolio[];

  @OneToMany(() => Transaction, transaction => transaction.stock)
  transactions: Transaction[];

  @OneToMany(() => StockNews, news => news.stock)
  news: StockNews[];

  @OneToMany(() => AnalystRating, rating => rating.stock)
  ratings: AnalystRating[];

  @OneToMany(() => StockFinancials, financials => financials.stock)
  financials: StockFinancials[];

  @OneToOne(() => StockCompanyInfo, companyInfo => companyInfo.stock)
  companyInfo: StockCompanyInfo;

  @OneToMany(() => StockLeadership, leadership => leadership.stock)
  leadership: StockLeadership[];

  @OneToMany(() => StockShareholders, shareholders => shareholders.stock)
  shareholders: StockShareholders[];

  @OneToMany(() => StockInsiderTrading, insiderTrading => insiderTrading.stock)
  insiderTrading: StockInsiderTrading[];

  @OneToMany(() => StockCompanyHistory, companyHistory => companyHistory.stock)
  companyHistory: StockCompanyHistory[];
}
