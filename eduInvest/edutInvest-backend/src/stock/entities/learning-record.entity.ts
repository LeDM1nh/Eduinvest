import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Stock } from './stock.entity';
import { Transaction } from './transaction.entity';

export enum LearningRecordType {
  STOCK_PURCHASE = 'stock_purchase',
  RISK_WARNING = 'risk_warning',
  FINANCIAL_RED_FLAG = 'financial_red_flag',
  NEWS_RED_FLAG = 'news_red_flag',
  ANALYST_RED_FLAG = 'analyst_red_flag',
  LEADERSHIP_RED_FLAG = 'leadership_red_flag',
  SHAREHOLDER_RED_FLAG = 'shareholder_red_flag',
  INSIDER_TRADING_RED_FLAG = 'insider_trading_red_flag',
}

export enum LearningRecordStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  DISMISSED = 'dismissed',
}

@Entity('learning_records')
@Index(['user', 'stock', 'type'])
@Index(['user', 'createdAt'])
export class LearningRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  userId: string;

  @Column('uuid')
  stockId: string;

  @Column('uuid', { nullable: true })
  transactionId: string;

  @Column({
    type: 'enum',
    enum: LearningRecordType,
  })
  type: LearningRecordType;

  @Column({ length: 255 })
  title: string;

  @Column('text')
  description: string;

  @Column({ length: 100, nullable: true })
  redFlagCategory: string; // 'financial', 'news', 'leadership', etc.

  @Column('text', { nullable: true })
  redFlagReason: string;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  stockPriceAtTime: number;

  @Column('int', { nullable: true })
  quantityPurchased: number;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  totalInvestment: number;

  @Column({
    type: 'enum',
    enum: LearningRecordStatus,
    default: LearningRecordStatus.ACTIVE,
  })
  status: LearningRecordStatus;

  @Column('boolean', { default: false })
  isAcknowledged: boolean;

  @Column('timestamp', { nullable: true })
  acknowledgedAt: Date;

  @Column('text', { nullable: true })
  studentNote: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, user => user.learningRecords, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Stock, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stockId' })
  stock: Stock;

  @ManyToOne(() => Transaction, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'transactionId' })
  transaction: Transaction;
}
