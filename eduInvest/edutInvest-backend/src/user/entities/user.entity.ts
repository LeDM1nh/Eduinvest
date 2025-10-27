import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, OneToOne } from 'typeorm';
import { UserPortfolio } from '../../stock/entities/user-portfolio.entity';
import { Transaction } from '../../stock/entities/transaction.entity';
import { UserBalance } from '../../stock/entities/user-balance.entity';
import { LearningRecord } from '../../stock/entities/learning-record.entity';

export enum UserRole {
  STUDENT = 'student',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.STUDENT,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Column({ nullable: true })
  passwordResetToken: string;

  @Column({ nullable: true })
  passwordResetExpires: Date;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  birthday: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => UserPortfolio, portfolio => portfolio.user)
  portfolios: UserPortfolio[];

  @OneToMany(() => Transaction, transaction => transaction.user)
  transactions: Transaction[];

  @OneToOne(() => UserBalance, balance => balance.user)
  balance: UserBalance;

  @OneToMany(() => LearningRecord, learningRecord => learningRecord.user)
  learningRecords: LearningRecord[];
}
