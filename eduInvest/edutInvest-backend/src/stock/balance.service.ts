import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserBalance } from './entities/user-balance.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
  ) {}

  async getUserBalance(userId: string) {
    const balance = await this.balanceRepository.findOne({
      where: { userId },
    });

    if (!balance) {
      // Create default balance if not exists
      const newBalance = this.balanceRepository.create({
        userId,
        cashBalance: 50000000, // 50M VND initial balance
        totalAssets: 50000000,
        initialCapital: 50000000,
        totalProfit: 0,
        profitPercent: 0,
      });
      
      const savedBalance = await this.balanceRepository.save(newBalance);
      return this.formatBalanceResponse(savedBalance, 0);
    }

    // Calculate portfolio value
    const portfolioValue = await this.calculatePortfolioValue(userId);
    
    return this.formatBalanceResponse(balance, portfolioValue);
  }

  private async calculatePortfolioValue(userId: string): Promise<number> {
    const portfolios = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock'],
    });

    return portfolios.reduce((total, portfolio) => {
      return total + parseFloat(portfolio.currentValue.toString());
    }, 0);
  }

  private formatBalanceResponse(balance: UserBalance, portfolioValue: number) {
    return {
      cashBalance: parseFloat(balance.cashBalance.toString()),
      totalAssets: parseFloat(balance.totalAssets.toString()),
      initialCapital: parseFloat(balance.initialCapital.toString()),
      totalProfit: parseFloat(balance.totalProfit.toString()),
      profitPercent: parseFloat(balance.profitPercent.toString()),
      portfolioValue,
    };
  }
}
