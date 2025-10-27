import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_financials')
export class StockFinancials {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ length: 20 })
  period: string; // Q4 2023, 2023, etc.

  @Column({ length: 10 })
  periodType: string; // 'quarterly', 'yearly'

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  revenue: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  profit: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  eps: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  growthPercent: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  currentAssets: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  longTermAssets: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  totalAssets: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  shortTermDebt: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  longTermDebt: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  equity: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  operatingCashFlow: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  investingCashFlow: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  financingCashFlow: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  netCashChange: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  roe: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  roa: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  debtEquityRatio: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  currentRatio: number;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.financials)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
