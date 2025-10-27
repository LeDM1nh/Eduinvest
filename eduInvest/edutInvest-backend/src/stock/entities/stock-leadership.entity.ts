import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_leadership')
export class StockLeadership {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ length: 100 })
  position: string;

  @Column({ length: 100 })
  name: string;

  @Column({ nullable: true })
  experienceYears: number;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Stock, stock => stock.leadership)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
