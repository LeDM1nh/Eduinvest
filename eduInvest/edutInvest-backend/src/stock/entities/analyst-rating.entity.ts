import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('analyst_ratings')
export class AnalystRating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column()
  analystName: string;

  @Column({ nullable: true })
  firmName: string;

  @Column({
    type: 'enum',
    enum: ['buy', 'hold', 'sell', 'strong_buy', 'strong_sell'],
  })
  rating: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';

  @Column({ type: 'float', nullable: true })
  targetPrice: number;

  @Column({ type: 'float', nullable: true })
  currentPrice: number;

  @Column('text', { nullable: true })
  recommendation: string;

  @Column('text', { nullable: true })
  analysis: string;

  @Column({ nullable: true })
  reportUrl: string;

  @Column()
  publishedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Stock, stock => stock.ratings)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
