import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_prices')
@Index(['stock', 'date'], { unique: true })
export class StockPrice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  stockId: string;

  @Column('date')
  date: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  openPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  highPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  lowPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  closePrice: number;

  @Column({ type: 'bigint' })
  volume: number;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.stockPrices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
