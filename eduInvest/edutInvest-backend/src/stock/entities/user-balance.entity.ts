import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, UpdateDateColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('user_balances')
@Index(['user'], { unique: true })
export class UserBalance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  userId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 50000000 })
  cashBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 50000000 })
  totalAssets: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 50000000 })
  initialCapital: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalProfit: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  profitPercent: number;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToOne(() => User, user => user.balance, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
