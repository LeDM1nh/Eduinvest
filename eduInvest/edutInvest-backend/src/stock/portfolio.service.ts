import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { Stock } from './entities/stock.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class PortfolioService {
  constructor(
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getUserPortfolio(userId: string) {
    const portfolios = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock'],
    });

    const portfolioData = portfolios.map(portfolio => {
      // Calculate current price based on annual price change
      let currentPrice = parseFloat(portfolio.stock.currentPrice.toString());
      if (portfolio.stock.annualPriceChangePercent !== null) {
        const annualChange = parseFloat(portfolio.stock.annualPriceChangePercent.toString());
        currentPrice = parseFloat(portfolio.averagePrice.toString()) * (1 + annualChange / 100);
      }
      
      // Calculate current value and profit/loss
      const currentValue = portfolio.quantity * currentPrice;
      const profitLoss = currentValue - parseFloat(portfolio.totalInvestment.toString());
      const profitPercent = parseFloat(portfolio.totalInvestment.toString()) > 0 
        ? (profitLoss / parseFloat(portfolio.totalInvestment.toString())) * 100 
        : 0;

      return {
        stockId: portfolio.stock.id,
        symbol: portfolio.stock.symbol,
        name: portfolio.stock.name,
        quantity: portfolio.quantity,
        averagePrice: parseFloat(portfolio.averagePrice.toString()),
        currentPrice: currentPrice,
        totalInvestment: parseFloat(portfolio.totalInvestment.toString()),
        currentValue: currentValue,
        profitLoss: profitLoss,
        profitPercent: profitPercent,
      };
    });

    // Calculate summary
    const summary = portfolioData.reduce(
      (acc, item) => ({
        totalInvestment: acc.totalInvestment + item.totalInvestment,
        totalValue: acc.totalValue + item.currentValue,
      }),
      { totalInvestment: 0, totalValue: 0 }
    );

    const totalProfit = summary.totalValue - summary.totalInvestment;
    const profitPercent = summary.totalInvestment > 0 
      ? (totalProfit / summary.totalInvestment) * 100 
      : 0;

    return {
      data: portfolioData,
      summary: {
        totalInvestment: summary.totalInvestment,
        totalValue: summary.totalValue,
        totalProfit,
        profitPercent,
      },
    };
  }

  async getPortfolioStatistics(userId: string) {
    // This would require more complex queries
    // For now, returning basic stats
    const portfolios = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock'],
    });

    const totalTrades = portfolios.length;
    
    let bestPerforming = null;
    let worstPerforming = null;
    
    if (portfolios.length > 0) {
      bestPerforming = portfolios.reduce((best, current) => 
        parseFloat(current.profitPercent.toString()) > parseFloat(best.profitPercent.toString()) ? current : best
      );

      worstPerforming = portfolios.reduce((worst, current) => 
        parseFloat(current.profitPercent.toString()) < parseFloat(worst.profitPercent.toString()) ? current : worst
      );
    }

    return {
      totalTrades,
      buyTrades: 0, // Would need to query transactions
      sellTrades: 0, // Would need to query transactions
      totalProfit: portfolios.reduce((sum, p) => sum + parseFloat(p.profitLoss.toString()), 0),
      winRate: 0, // Would need to calculate based on transactions
      avgProfitPerTrade: 0, // Would need to calculate based on transactions
      bestPerformingStock: bestPerforming ? {
        symbol: bestPerforming.stock.symbol,
        name: bestPerforming.stock.name,
        profitPercent: parseFloat(bestPerforming.profitPercent.toString()),
      } : null,
      worstPerformingStock: worstPerforming ? {
        symbol: worstPerforming.stock.symbol,
        name: worstPerforming.stock.name,
        profitPercent: parseFloat(worstPerforming.profitPercent.toString()),
      } : null,
    };
  }

  async updatePortfolioAfterTransaction(
    userId: string,
    stockId: string,
    quantity: number,
    price: number,
    transactionType: 'buy' | 'sell'
  ) {
    const existingPortfolio = await this.portfolioRepository.findOne({
      where: { userId, stockId },
      relations: ['stock'],
    });

    if (transactionType === 'buy') {
      if (existingPortfolio) {
        // Update existing portfolio
        const newTotalQuantity = existingPortfolio.quantity + quantity;
        const newTotalInvestment = parseFloat(existingPortfolio.totalInvestment.toString()) + (quantity * price);
        const newAveragePrice = newTotalInvestment / newTotalQuantity;
        
        // Calculate current price based on annual price change
        let currentPrice = parseFloat(existingPortfolio.stock.currentPrice.toString());
        if (existingPortfolio.stock.annualPriceChangePercent !== null) {
          const annualChange = parseFloat(existingPortfolio.stock.annualPriceChangePercent.toString());
          currentPrice = newAveragePrice * (1 + annualChange / 100);
        }
        
        const currentValue = newTotalQuantity * currentPrice;
        const profitLoss = currentValue - newTotalInvestment;
        const profitPercent = (profitLoss / newTotalInvestment) * 100;

        await this.portfolioRepository.update(
          { id: existingPortfolio.id },
          {
            quantity: newTotalQuantity,
            averagePrice: newAveragePrice,
            totalInvestment: newTotalInvestment,
            currentValue,
            profitLoss,
            profitPercent,
          }
        );
      } else {
        // Create new portfolio entry
        const stock = await this.stockRepository.findOne({ where: { id: stockId } });
        if (!stock) {
          throw new NotFoundException('Stock not found');
        }

        const totalInvestment = quantity * price;
        
        // Calculate current price based on annual price change
        let currentPrice = parseFloat(stock.currentPrice.toString());
        if (stock.annualPriceChangePercent !== null) {
          const annualChange = parseFloat(stock.annualPriceChangePercent.toString());
          currentPrice = price * (1 + annualChange / 100);
        }
        
        const currentValue = quantity * currentPrice;
        const profitLoss = currentValue - totalInvestment;
        const profitPercent = (profitLoss / totalInvestment) * 100;

        const newPortfolio = this.portfolioRepository.create({
          userId,
          stockId,
          quantity,
          averagePrice: price,
          totalInvestment,
          currentValue,
          profitLoss,
          profitPercent,
        });

        await this.portfolioRepository.save(newPortfolio);
      }
    } else if (transactionType === 'sell') {
      if (!existingPortfolio || existingPortfolio.quantity < quantity) {
        throw new Error('Insufficient stock quantity to sell');
      }

      const newQuantity = existingPortfolio.quantity - quantity;
      const soldValue = quantity * price;
      const newTotalInvestment = parseFloat(existingPortfolio.totalInvestment.toString()) - (quantity * parseFloat(existingPortfolio.averagePrice.toString()));
      
      if (newQuantity === 0) {
        // Remove portfolio entry if all stocks sold
        await this.portfolioRepository.remove(existingPortfolio);
      } else {
        // Update portfolio
        // Calculate current price based on annual price change
        let currentPrice = parseFloat(existingPortfolio.stock.currentPrice.toString());
        if (existingPortfolio.stock.annualPriceChangePercent !== null) {
          const annualChange = parseFloat(existingPortfolio.stock.annualPriceChangePercent.toString());
          currentPrice = parseFloat(existingPortfolio.averagePrice.toString()) * (1 + annualChange / 100);
        }
        
        const currentValue = newQuantity * currentPrice;
        const profitLoss = currentValue - newTotalInvestment;
        const profitPercent = newTotalInvestment > 0 ? (profitLoss / newTotalInvestment) * 100 : 0;

        await this.portfolioRepository.update(
          { id: existingPortfolio.id },
          {
            quantity: newQuantity,
            totalInvestment: newTotalInvestment,
            currentValue,
            profitLoss,
            profitPercent,
          }
        );
      }
    }
  }
}
