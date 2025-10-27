import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { UserBalance } from './entities/user-balance.entity';
import { Stock } from './entities/stock.entity';
import { GetPortfolioPerformanceDto, PerformancePeriod } from './dto/portfolio-performance.dto';

@Injectable()
export class PerformanceService {
  constructor(
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getPortfolioPerformance(userId: string, query: GetPortfolioPerformanceDto) {
    const { period, from, to } = query;
    
    // For demo purposes, generate mock performance data
    // In production, this would query actual historical portfolio values
    const data = this.generateMockPerformanceData(period, from, to);
    
    const summary = this.calculatePerformanceSummary(data);

    return {
      data,
      summary,
    };
  }

  async getRiskAnalysis(userId: string) {
    const portfolios = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock'],
    });

    if (portfolios.length === 0) {
      return {
        risk_level: 'low' as const,
        diversification_score: 100,
        liquidity_score: 100,
        concentration_risk: {
          top_5_holdings_percent: 0,
          sector_concentration: {},
        },
        recommendations: ['Start building your portfolio by buying stocks'],
      };
    }

    const totalValue = portfolios.reduce((sum, p) => sum + parseFloat(p.currentValue.toString()), 0);
    
    // Calculate sector concentration
    const sectorGroups = portfolios.reduce((groups, portfolio) => {
      const sector = portfolio.stock.sector || 'Khác';
      if (!groups[sector]) {
        groups[sector] = 0;
      }
      groups[sector] += parseFloat(portfolio.currentValue.toString());
      return groups;
    }, {} as Record<string, number>);

    // Calculate sector concentration percentages
    const sectorConcentration = Object.entries(sectorGroups).reduce((acc, [sector, value]) => {
      acc[sector] = (value / totalValue) * 100;
      return acc;
    }, {} as Record<string, number>);

    // Top 5 holdings percentage
    const sortedPortfolios = portfolios.sort((a, b) => 
      parseFloat(b.currentValue.toString()) - parseFloat(a.currentValue.toString())
    );
    const top5Value = sortedPortfolios.slice(0, 5).reduce((sum, p) => 
      sum + parseFloat(p.currentValue.toString()), 0
    );
    const top5Percent = (top5Value / totalValue) * 100;

    // Diversification score (0-100)
    const numSectors = Object.keys(sectorConcentration).length;
    const maxSectorWeight = Math.max(...Object.values(sectorConcentration));
    const diversificationScore = Math.max(0, 100 - maxSectorWeight);

    // Risk level assessment
    let riskLevel: 'low' | 'medium' | 'high';
    if (maxSectorWeight > 50 || top5Percent > 80) {
      riskLevel = 'high';
    } else if (maxSectorWeight > 30 || top5Percent > 60) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
    }

    // Liquidity score (based on number of holdings)
    const liquidityScore = Math.min(100, portfolios.length * 20);

    // Generate recommendations
    const recommendations = this.generateRecommendations(riskLevel, diversificationScore, sectorConcentration);

    return {
      risk_level: riskLevel,
      diversification_score: Math.round(diversificationScore),
      liquidity_score: liquidityScore,
      concentration_risk: {
        top_5_holdings_percent: Math.round(top5Percent),
        sector_concentration: sectorConcentration,
      },
      recommendations,
    };
  }

  private generateMockPerformanceData(period?: PerformancePeriod, from?: string, to?: string) {
    const data = [];
    const now = new Date();
    const days = this.getDaysForPeriod(period, from, to);
    
    let baseValue = 50000000; // 50M starting value
    
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Simulate daily returns
      const dailyReturn = (Math.random() - 0.5) * 0.05; // ±2.5% daily
      baseValue *= (1 + dailyReturn);
      
      const profitLoss = baseValue - 50000000;
      const profitPercent = (profitLoss / 50000000) * 100;
      const cashBalance = Math.max(0, 50000000 - (baseValue * 0.7)); // Assume 70% invested
      
      data.push({
        date: date.toISOString().split('T')[0],
        portfolio_value: Math.round(baseValue),
        profit_loss: Math.round(profitLoss),
        profit_percent: Math.round(profitPercent * 100) / 100,
        cash_balance: Math.round(cashBalance),
      });
    }
    
    return data;
  }

  private getDaysForPeriod(period?: PerformancePeriod, from?: string, to?: string): number {
    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);
      return Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24));
    }

    switch (period) {
      case PerformancePeriod.ONE_DAY:
        return 1;
      case PerformancePeriod.ONE_WEEK:
        return 7;
      case PerformancePeriod.ONE_MONTH:
        return 30;
      case PerformancePeriod.THREE_MONTHS:
        return 90;
      case PerformancePeriod.SIX_MONTHS:
        return 180;
      case PerformancePeriod.ONE_YEAR:
        return 365;
      default:
        return 30;
    }
  }

  private calculatePerformanceSummary(data: any[]) {
    if (data.length === 0) {
      return {
        total_return: 0,
        annualized_return: 0,
        volatility: 0,
        sharpe_ratio: 0,
        max_drawdown: 0,
      };
    }

    const returns = [];
    for (let i = 1; i < data.length; i++) {
      const dailyReturn = (data[i].portfolio_value - data[i - 1].portfolio_value) / data[i - 1].portfolio_value;
      returns.push(dailyReturn);
    }

    const totalReturn = (data[data.length - 1].portfolio_value - data[0].portfolio_value) / data[0].portfolio_value;
    const annualizedReturn = Math.pow(1 + totalReturn, 365 / data.length) - 1;
    
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance) * Math.sqrt(252); // Annualized
    
    const sharpeRatio = volatility > 0 ? (annualizedReturn - 0.02) / volatility : 0; // Assuming 2% risk-free rate
    
    // Calculate max drawdown
    let maxDrawdown = 0;
    let peak = data[0].portfolio_value;
    for (const point of data) {
      if (point.portfolio_value > peak) {
        peak = point.portfolio_value;
      }
      const drawdown = (peak - point.portfolio_value) / peak;
      maxDrawdown = Math.max(maxDrawdown, drawdown);
    }

    return {
      total_return: Math.round(totalReturn * 10000) / 100, // Convert to percentage
      annualized_return: Math.round(annualizedReturn * 10000) / 100,
      volatility: Math.round(volatility * 10000) / 100,
      sharpe_ratio: Math.round(sharpeRatio * 100) / 100,
      max_drawdown: Math.round(maxDrawdown * 10000) / 100,
    };
  }

  private generateRecommendations(riskLevel: string, diversificationScore: number, sectorConcentration: Record<string, number>) {
    const recommendations = [];

    if (riskLevel === 'high') {
      recommendations.push('Consider diversifying your portfolio to reduce risk');
    }

    if (diversificationScore < 70) {
      recommendations.push('Increase diversification by investing in different sectors');
    }

    const maxSector = Object.entries(sectorConcentration).reduce((max, [sector, weight]) => 
      weight > max.weight ? { sector, weight } : max, 
      { sector: '', weight: 0 }
    );

    if (maxSector.weight > 40) {
      recommendations.push(`Reduce exposure to ${maxSector.sector} sector (currently ${Math.round(maxSector.weight)}%)`);
    }

    if (recommendations.length === 0) {
      recommendations.push('Your portfolio is well diversified. Consider adding more growth stocks.');
    }

    return recommendations;
  }
}
