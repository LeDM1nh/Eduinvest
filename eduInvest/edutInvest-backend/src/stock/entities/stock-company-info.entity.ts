import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { Stock } from './stock.entity';

@Entity('stock_company_info')
export class StockCompanyInfo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  stockId: string;

  @Column({ length: 300, nullable: true })
  fullName: string;

  @Column({ nullable: true })
  foundedYear: number;

  @Column({ length: 200, nullable: true })
  headquarters: string;

  @Column({ length: 200, nullable: true })
  website: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 20, nullable: true })
  taxCode: string;

  @Column({ type: 'date', nullable: true })
  listingDate: Date;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  charterCapital: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  parValue: number;

  @Column({ type: 'date', nullable: true })
  registrationDate: Date;

  @Column({ length: 200, nullable: true })
  licensingAuthority: string;

  @Column({ length: 50, nullable: true })
  status: string;

  @Column({ default: false })
  isRedFlag: boolean;

  @Column({ type: 'text', nullable: true })
  redFlagReason: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @OneToOne(() => Stock, stock => stock.companyInfo)
  @JoinColumn({ name: 'stockId' })
  stock: Stock;
}
