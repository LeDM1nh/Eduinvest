import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_shareholders')
export class StockShareholders {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ nullable: true })
  rank: number;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'bigint', nullable: true })
  shares: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  percentage: number;

  @Column({ length: 20, nullable: true })
  type: string; // 'institutional', 'individual'

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.shareholders)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
