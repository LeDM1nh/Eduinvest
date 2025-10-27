import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Stock } from './stock.entity';

export enum EventType {
  MILESTONE = 'milestone',
  ACHIEVEMENT = 'achievement',
  EXPANSION = 'expansion',
  CRISIS = 'crisis',
  MERGER = 'merger',
  ACQUISITION = 'acquisition',
  IPO = 'ipo',
  PARTNERSHIP = 'partnership',
  AWARD = 'award',
  SCANDAL = 'scandal',
}

@Entity('stock_company_history')
export class StockCompanyHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ length: 200 })
  eventTitle: string;

  @Column('text', { nullable: true })
  eventDescription: string;

  @Column({
    type: 'enum',
    enum: EventType,
    default: EventType.MILESTONE,
  })
  eventType: EventType;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.companyHistory)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
