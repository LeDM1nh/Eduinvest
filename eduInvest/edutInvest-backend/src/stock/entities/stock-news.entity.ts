import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_news')
export class StockNews {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column('text', { nullable: true })
  summary: string;

  @Column({ nullable: true })
  source: string;

  @Column({ nullable: true })
  url: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({
    type: 'enum',
    enum: ['positive', 'negative', 'neutral'],
    default: 'neutral',
  })
  sentiment: 'positive' | 'negative' | 'neutral';

  @Column({ type: 'float', nullable: true })
  sentimentScore: number;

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

  @ManyToOne(() => Stock, stock => stock.news)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
