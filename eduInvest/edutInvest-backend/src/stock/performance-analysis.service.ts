import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { UserBalance } from './entities/user-balance.entity';
import { StockPrice } from './entities/stock-price.entity';
import { Stock } from './entities/stock.entity';
import { PerformanceChartData, PerformanceAnalysisParams, PerformanceAnalysisResponse } from './dto/performance-chart.dto';

@Injectable()
export class PerformanceAnalysisService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(StockPrice)
    private stockPriceRepository: Repository<StockPrice>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async analyzePerformance(userId: string, params?: PerformanceAnalysisParams): Promise<PerformanceAnalysisResponse> {
    // Get user transactions
    const transactions = await this.transactionRepository.find({
      where: { userId },
      order: { transactionDate: 'ASC' }
    });

    // Get user portfolio with stock details
    const portfolio = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock']
    });

    // Get user balance
    const balance = await this.balanceRepository.findOne({
      where: { userId }
    });

    // Calculate current portfolio value based on annual price changes
    const currentPortfolioValue = await this.calculateCurrentPortfolioValue(portfolio);
    
    // Calculate total investment amount from portfolio (same as Portfolio API)
    const totalInvestment = portfolio.reduce((sum, position) => 
      sum + parseFloat(position.totalInvestment.toString()), 0
    );
    
    // Calculate actual profit/loss
    const totalProfit = currentPortfolioValue - totalInvestment;
    
    // Calculate ROI based on initial capital
    const initialCapital = balance?.initialCapital || 100000000; // 100M VND
    const roi = totalProfit !== null && initialCapital > 0 ? (totalProfit / initialCapital) * 100 : 0;

    // Calculate other metrics
    const winRate = this.calculateWinRate(transactions);
    const sharpeRatio = this.calculateSharpeRatio(transactions);
    const maxDrawdown = this.calculateMaxDrawdown(transactions);

    // Generate performance chart data
    const performanceChart = this.generatePerformanceChart(transactions, totalInvestment);
    
    // Calculate performance by period
    const performanceByPeriod = this.calculatePerformanceByPeriod(transactions);

    // Generate chart data if requested
    let chartData: PerformanceChartData | undefined;
    if (params?.includeChartData) {
      chartData = await this.generateDetailedChartData(transactions, portfolio, params);
    }

    return {
      performanceMetrics: {
        totalProfit: {
          value: totalProfit || 0,
          percentage: roi || 0,
          trend: (totalProfit || 0) > 0 ? 'up' : 'down'
        },
        roi: {
          value: roi || 0,
          benchmark: 8.3, // VN-Index average
          outperformance: (roi || 0) > 8.3
        },
        sharpeRatio: {
          value: sharpeRatio,
          interpretation: this.interpretSharpeRatio(sharpeRatio)
        },
        maxDrawdown: {
          value: maxDrawdown.value,
          period: maxDrawdown.period
        },
        winRate: {
          value: winRate.percentage,
          totalTrades: winRate.totalTrades,
          winningTrades: winRate.winningTrades
        }
      },
      performanceByPeriod,
      currentPortfolioValue: currentPortfolioValue,
      totalTrades: transactions.length,
      chartData,
      lastUpdated: new Date().toISOString(),
      dataRange: this.calculateDataRange(transactions)
    };
  }

  private calculateTotalInvestment(transactions: Transaction[]): number {
    let totalInvestment = 0;
    
    transactions.forEach(transaction => {
      if (transaction.transactionType === TransactionType.BUY) {
        // For BUY transactions, netAmount is what we actually paid (including fees)
        totalInvestment += parseFloat(transaction.netAmount.toString());
      } else if (transaction.transactionType === TransactionType.SELL) {
        // For SELL transactions, netAmount is what we received (after fees)
        // We subtract this because it reduces our net investment
        totalInvestment -= parseFloat(transaction.netAmount.toString());
      }
    });
    
    return totalInvestment;
  }

  private calculateWinRate(transactions: Transaction[]): { percentage: number; totalTrades: number; winningTrades: number } {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    let winningTrades = 0;
    let totalTrades = Math.min(buyTransactions.length, sellTransactions.length);
    
    for (let i = 0; i < totalTrades; i++) {
      const buy = buyTransactions[i];
      const sell = sellTransactions[i];
      
      if (sell && sell.totalAmount > buy.totalAmount) {
        winningTrades++;
      }
    }
    
    return {
      percentage: totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0,
      totalTrades,
      winningTrades
    };
  }

  private calculateSharpeRatio(transactions: Transaction[]): number {
    if (transactions.length < 2) return 0;
    
    // Simplified Sharpe ratio calculation based on transaction amounts
    const amounts = transactions.map(t => parseFloat(t.netAmount.toString()));
    const avgAmount = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - avgAmount, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    
    // Risk-free rate assumed to be 0 for simplicity
    return stdDev > 0 ? avgAmount / stdDev : 0;
  }

  private calculateMaxDrawdown(transactions: Transaction[]): { value: number; period: string } {
    if (transactions.length === 0) return { value: 0, period: 'N/A' };
    
    // Calculate cumulative investment to find drawdown
    let cumulativeInvestment = 0;
    let peak = 0;
    let maxDrawdown = 0;
    let drawdownPeriod = '';
    
    transactions.forEach(transaction => {
      if (transaction.transactionType === TransactionType.BUY) {
        cumulativeInvestment += parseFloat(transaction.netAmount.toString());
      } else if (transaction.transactionType === TransactionType.SELL) {
        cumulativeInvestment -= parseFloat(transaction.netAmount.toString());
      }
      
      if (cumulativeInvestment > peak) {
        peak = cumulativeInvestment;
      }
      
      const drawdown = peak > 0 ? ((peak - cumulativeInvestment) / peak) * 100 : 0;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
        drawdownPeriod = transaction.transactionDate.toISOString().split('T')[0];
      }
    });
    
    return {
      value: maxDrawdown,
      period: drawdownPeriod
    };
  }

  private interpretSharpeRatio(ratio: number): string {
    if (ratio > 1) return 'Good';
    if (ratio > 0.5) return 'Average';
    return 'Needs improvement';
  }

  private generatePerformanceChart(transactions: Transaction[], totalInvestment: number): any {
    const chartData = [];
    let cumulativeInvestment = 0;
    
    // Sort transactions by date
    const sortedTransactions = transactions.sort((a, b) => 
      new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
    );
    
    for (const transaction of sortedTransactions) {
      if (transaction.transactionType === TransactionType.BUY) {
        cumulativeInvestment += parseFloat(transaction.netAmount.toString());
      } else if (transaction.transactionType === TransactionType.SELL) {
        cumulativeInvestment -= parseFloat(transaction.netAmount.toString());
      }
      
      // Calculate portfolio value at this point (simplified - using total investment as proxy)
      const portfolioValue = cumulativeInvestment;
      
      chartData.push({
        date: transaction.transactionDate.toISOString().split('T')[0],
        portfolioValue: portfolioValue,
        benchmark: Math.round(portfolioValue * 0.083 * 100) / 100 // Mock benchmark (8.3% annual return)
      });
    }
    
    return {
      type: 'line',
      data: chartData,
      period: 'ALL'
    };
  }

  private calculatePerformanceByPeriod(transactions: Transaction[]): any {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

    return {
      daily: this.calculatePeriodPerformance(transactions, oneDayAgo, now),
      weekly: this.calculatePeriodPerformance(transactions, oneWeekAgo, now),
      monthly: this.calculatePeriodPerformance(transactions, oneMonthAgo, now),
      yearly: this.calculatePeriodPerformance(transactions, oneYearAgo, now)
    };
  }

  private calculatePeriodPerformance(transactions: Transaction[], startDate: Date, endDate: Date): { profit: number; trades: number } {
    const periodTransactions = transactions.filter(t => 
      t.transactionDate >= startDate && t.transactionDate <= endDate
    );
    
    const profit = this.calculateTotalInvestment(periodTransactions);
    const trades = periodTransactions.length;
    
    return { profit, trades };
  }

  private async calculateCurrentPortfolioValue(portfolio: UserPortfolio[]): Promise<number> {
    let totalValue = 0;
    
    for (const position of portfolio) {
      if (position.stock && position.stock.annualPriceChangePercent !== null) {
        // Calculate current price based on annual price change
        const averagePrice = parseFloat(position.averagePrice.toString());
        const annualChange = parseFloat(position.stock.annualPriceChangePercent.toString());
        const currentPrice = averagePrice * (1 + annualChange / 100);
        totalValue += position.quantity * currentPrice;
      } else {
        // Fallback to average price if no annual change data
        const averagePrice = parseFloat(position.averagePrice.toString());
        totalValue += position.quantity * averagePrice;
      }
    }
    
    return totalValue;
  }

  private async generateDetailedChartData(
    transactions: Transaction[], 
    portfolio: UserPortfolio[], 
    params: PerformanceAnalysisParams
  ): Promise<PerformanceChartData> {
    // Generate portfolio value data over time
    const portfolioValue = await this.generatePortfolioValueData(transactions, portfolio, params);
    
    // Generate benchmark data (simulated VN-Index)
    const benchmarkValue = this.generateBenchmarkData(portfolioValue, params);
    
    // Generate daily returns data
    const dailyReturns = this.generateDailyReturnsData(transactions, portfolioValue);
    
    // Generate return distribution
    const returnDistribution = this.generateReturnDistribution(dailyReturns);
    
    // Generate period comparison
    const periodComparison = this.generatePeriodComparison(portfolioValue, benchmarkValue);

    return {
      portfolioValue,
      benchmarkValue,
      dailyReturns,
      returnDistribution,
      periodComparison
    };
  }

  private async generatePortfolioValueData(
    transactions: Transaction[], 
    portfolio: UserPortfolio[], 
    params: PerformanceAnalysisParams
  ): Promise<any[]> {
    const data = [];
    const startDate = this.getStartDate(params);
    const endDate = new Date();
    
    // Sort transactions by date
    const sortedTransactions = transactions.sort((a, b) => 
      new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
    );

    let currentDate = new Date(startDate);
    let cumulativeInvestment = 0;
    let cumulativeValue = 0;

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Calculate investment and value up to this date
      const transactionsUpToDate = sortedTransactions.filter(t => 
        new Date(t.transactionDate) <= currentDate
      );

      cumulativeInvestment = this.calculateTotalInvestment(transactionsUpToDate);
      cumulativeValue = await this.calculatePortfolioValueAtDate(portfolio, currentDate);

      const profit = cumulativeValue - cumulativeInvestment;
      const profitPercent = cumulativeInvestment > 0 ? (profit / cumulativeInvestment) * 100 : 0;

      data.push({
        date: dateStr,
        value: Math.round(cumulativeValue * 100) / 100,
        investedAmount: Math.round(cumulativeInvestment * 100) / 100,
        profit: Math.round(profit * 100) / 100,
        profitPercent: Math.round(profitPercent * 100) / 100
      });

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return data;
  }

  private generateBenchmarkData(portfolioValue: any[], params: PerformanceAnalysisParams): any[] {
    const data = [];
    let benchmarkValue = 1200; // Starting VN-Index value
    
    for (const point of portfolioValue) {
      // Simulate VN-Index movement (8.3% annual return with some volatility)
      const dailyReturn = (Math.random() - 0.5) * 0.02 + (0.083 / 365); // ±1% daily volatility
      benchmarkValue *= (1 + dailyReturn);
      
      const change = benchmarkValue - 1200;
      const changePercent = (change / 1200) * 100;

      data.push({
        date: point.date,
        value: Math.round(benchmarkValue * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100
      });
    }

    return data;
  }

  private generateDailyReturnsData(transactions: Transaction[], portfolioValue: any[]): any[] {
    const data = [];
    
    for (let i = 1; i < portfolioValue.length; i++) {
      const current = portfolioValue[i];
      const previous = portfolioValue[i - 1];
      
      const dailyReturn = previous.value > 0 ? 
        ((current.value - previous.value) / previous.value) * 100 : 0;
      
      // Count transactions for this day
      const date = new Date(current.date);
      const dayTransactions = transactions.filter(t => {
        const transDate = new Date(t.transactionDate);
        return transDate.toDateString() === date.toDateString();
      });

      const volume = dayTransactions.reduce((sum, t) => 
        sum + parseFloat(t.totalAmount.toString()), 0
      );

      data.push({
        date: current.date,
        return: Math.round(dailyReturn * 100) / 100,
        volume: Math.round(volume),
        trades: dayTransactions.length
      });
    }

    return data;
  }

  private generateReturnDistribution(dailyReturns: any[]): any[] {
    const ranges = [
      { min: -Infinity, max: -5, label: "-5% to -∞" },
      { min: -5, max: -3, label: "-5% to -3%" },
      { min: -3, max: -1, label: "-3% to -1%" },
      { min: -1, max: 0, label: "-1% to 0%" },
      { min: 0, max: 1, label: "0% to 1%" },
      { min: 1, max: 3, label: "1% to 3%" },
      { min: 3, max: 5, label: "3% to 5%" },
      { min: 5, max: Infinity, label: "5% to +∞" }
    ];

    return ranges.map(range => {
      const count = dailyReturns.filter(d => 
        d.return >= range.min && d.return < range.max
      ).length;
      
      const percentage = dailyReturns.length > 0 ? 
        (count / dailyReturns.length) * 100 : 0;

      return {
        range: range.label,
        count,
        percentage: Math.round(percentage * 100) / 100
      };
    });
  }

  private generatePeriodComparison(portfolioValue: any[], benchmarkValue: any[]): any[] {
    const periods = ['1M', '3M', '6M', '1Y'];
    const data = [];

    for (const period of periods) {
      const daysBack = this.getDaysForPeriod(period);
      const startIndex = Math.max(0, portfolioValue.length - daysBack);
      
      if (startIndex < portfolioValue.length) {
        const startPortfolio = portfolioValue[startIndex].value;
        const endPortfolio = portfolioValue[portfolioValue.length - 1].value;
        const portfolioReturn = startPortfolio > 0 ? 
          ((endPortfolio - startPortfolio) / startPortfolio) * 100 : 0;

        const startBenchmark = benchmarkValue[startIndex].value;
        const endBenchmark = benchmarkValue[benchmarkValue.length - 1].value;
        const benchmarkReturn = startBenchmark > 0 ? 
          ((endBenchmark - startBenchmark) / startBenchmark) * 100 : 0;

        const outperformance = portfolioReturn - benchmarkReturn;

        data.push({
          period,
          portfolioReturn: Math.round(portfolioReturn * 100) / 100,
          benchmarkReturn: Math.round(benchmarkReturn * 100) / 100,
          outperformance: Math.round(outperformance * 100) / 100
        });
      }
    }

    return data;
  }

  private getStartDate(params: PerformanceAnalysisParams): Date {
    const now = new Date();
    const period = params?.chartPeriod || params?.period || 'ALL';
    
    switch (period) {
      case '1M': return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      case '3M': return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
      case '6M': return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
      case '1Y': return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      default: return new Date(now.getFullYear() - 1, 0, 1); // 1 year ago
    }
  }

  private getDaysForPeriod(period: string): number {
    switch (period) {
      case '1M': return 30;
      case '3M': return 90;
      case '6M': return 180;
      case '1Y': return 365;
      default: return 365;
    }
  }

  private async calculatePortfolioValueAtDate(portfolio: UserPortfolio[], date: Date): Promise<number> {
    // For simplicity, we'll use the current portfolio value
    // In a real implementation, you'd calculate historical values
    return await this.calculateCurrentPortfolioValue(portfolio);
  }

  private calculateDataRange(transactions: Transaction[]): any {
    if (transactions.length === 0) {
      return {
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        totalDays: 0
      };
    }

    const dates = transactions.map(t => new Date(t.transactionDate));
    const startDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const endDate = new Date(Math.max(...dates.map(d => d.getTime())));
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      totalDays
    };
  }
}
