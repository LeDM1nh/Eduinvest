import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_insider_trading')
export class StockInsiderTrading {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, nullable: true })
  position: string;

  @Column({ length: 20 })
  action: string; // 'buy', 'sell'

  @Column({ type: 'bigint', nullable: true })
  shares: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  price: number;

  @Column({ type: 'date', nullable: true })
  tradingDate: Date;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.insiderTrading)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
