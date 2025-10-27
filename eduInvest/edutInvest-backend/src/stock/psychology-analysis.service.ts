import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { LearningRecord, LearningRecordType } from './entities/learning-record.entity';
import { UserBalance } from './entities/user-balance.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { PsychologyAnalysisResponse } from './dto/psychology-analysis.dto';


@Injectable()
export class PsychologyAnalysisService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
    @InjectRepository(UserBalance)
    private userBalanceRepository: Repository<UserBalance>,
    @InjectRepository(UserPortfolio)
    private userPortfolioRepository: Repository<UserPortfolio>,
  ) {}

  async analyzePsychology(userId: string): Promise<PsychologyAnalysisResponse> {
    // Get user transactions
    const transactions = await this.transactionRepository.find({
      where: { userId },
      order: { transactionDate: 'DESC' },
      take: 50
    });

    // Get learning records
    const learningRecords = await this.transactionRepository.find({
      where: { userId },
      order: { transactionDate: 'DESC' },
      take: 30
    });

    // Get user balance history
    const balance = await this.userBalanceRepository.findOne({
      where: { userId }
    });

    // Calculate psychological metrics
    const emotionalTradingScore = this.calculateEmotionalTradingScore(transactions);
    const fearGreedIndex = this.calculateFearGreedIndex(transactions, learningRecords);
    const stressLevel = this.calculateStressLevel(transactions, balance);
    const confidenceLevel = this.calculateConfidenceLevel(transactions);
    const patienceScore = this.calculatePatienceScore(transactions);
    const fomoScore = this.calculateFomoScore(transactions);
    const panicSellingFrequency = this.calculatePanicSellingFrequency(transactions);
    const recoveryTime = this.calculateRecoveryTime(transactions);
    const riskAppetiteChanges = this.analyzeRiskAppetiteChanges(transactions);
    const behavioralPatterns = this.identifyBehavioralPatterns(transactions);
    const psychologicalProfile = this.generatePsychologicalProfile(
      emotionalTradingScore,
      fearGreedIndex,
      stressLevel,
      confidenceLevel,
      patienceScore
    );
    const emotionalJourney = this.mapEmotionalJourney(transactions, learningRecords);

    const result: PsychologyAnalysisResponse = {
      emotionalTradingScore,
      fearGreedIndex,
      stressLevel,
      confidenceLevel,
      patienceScore,
      fomoScore,
      panicSellingFrequency,
      recoveryTime,
      riskAppetiteChanges,
      behavioralPatterns,
      psychologicalProfile,
      emotionalJourney,
      insights: {
        summary: `Bạn là một ${psychologicalProfile.type.toLowerCase()} với mức độ tự tin ${confidenceLevel > 70 ? 'cao' : 'trung bình'} nhưng cần cải thiện khả năng kiểm soát cảm xúc.`,
        keyFindings: [
          `Có xu hướng giao dịch cảm xúc với điểm số ${emotionalTradingScore}/100`,
          `Chỉ số Fear & Greed ở mức ${fearGreedIndex > 70 ? 'tham lam' : fearGreedIndex < 30 ? 'sợ hãi' : 'cân bằng'} (${fearGreedIndex}/100)`,
          `Mức độ kiên nhẫn cần được cải thiện (${patienceScore}/100)`,
          `Tần suất bán hoảng loạn ở mức ${panicSellingFrequency > 30 ? 'cao' : panicSellingFrequency > 10 ? 'trung bình' : 'thấp'} (${panicSellingFrequency}%)`
        ],
        recommendations: behavioralPatterns.map(p => p.recommendation)
      },
      scores: {
        overall: Math.round((confidenceLevel + patienceScore + (100 - emotionalTradingScore)) / 3),
        breakdown: {
          emotional: 100 - emotionalTradingScore,
          behavioral: Math.round((patienceScore + confidenceLevel) / 2),
          risk: fearGreedIndex,
          decision: confidenceLevel
        }
      }
    };

    return result;
  }

  private calculateEmotionalTradingScore(transactions: Transaction[]): number {
    if (transactions.length === 0) return 50;

    let emotionalScore = 0;
    let totalWeight = 0;

    // Analyze transaction timing patterns
    for (let i = 0; i < transactions.length - 1; i++) {
      const current = transactions[i];
      const previous = transactions[i + 1];
      
      const timeDiff = new Date(current.transactionDate).getTime() - new Date(previous.transactionDate).getTime();
      const daysDiff = timeDiff / (1000 * 60 * 60 * 24);

      // Quick consecutive trades indicate emotional trading
      if (daysDiff < 1) {
        emotionalScore += 20;
        totalWeight += 1;
      } else if (daysDiff < 3) {
        emotionalScore += 10;
        totalWeight += 1;
      }
    }

    // Analyze transaction size patterns
    const avgTransactionSize = transactions.reduce((sum, t) => sum + parseFloat(t.totalAmount.toString()), 0) / transactions.length;
    const sizeVariations = transactions.filter(t => 
      Math.abs(parseFloat(t.totalAmount.toString()) - avgTransactionSize) > avgTransactionSize * 0.5
    ).length;

    emotionalScore += (sizeVariations / transactions.length) * 30;
    totalWeight += 1;

    return Math.min(100, Math.max(0, 50 + (totalWeight > 0 ? emotionalScore / totalWeight : 0)));
  }

  private calculateFearGreedIndex(transactions: Transaction[], learningRecords: any[]): number {
    if (transactions.length === 0) return 50;

    let fearGreedScore = 50;

    // Analyze buy/sell patterns
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    const buyRatio = buyTransactions.length / transactions.length;
    
    if (buyRatio > 0.8) {
      fearGreedScore += 20; // Greedy
    } else if (buyRatio < 0.3) {
      fearGreedScore -= 20; // Fearful
    }

    // Analyze learning records (Red Flags ignored)
    const redFlagCount = learningRecords.filter(r => r.isRedFlag).length;
    if (redFlagCount > 5) {
      fearGreedScore += 15; // Ignoring warnings = greedy
    }

    // Analyze transaction frequency
    const avgDaysBetweenTrades = this.calculateAvgDaysBetweenTrades(transactions);
    if (avgDaysBetweenTrades < 3) {
      fearGreedScore += 10; // High frequency = greedy
    }

    return Math.min(100, Math.max(0, fearGreedScore));
  }

  private calculateStressLevel(transactions: Transaction[], balance: UserBalance): number {
    if (transactions.length === 0) return 30;

    let stressScore = 30;

    // Analyze portfolio volatility
    const portfolioChanges = this.calculatePortfolioVolatility(transactions);
    stressScore += portfolioChanges * 20;

    // Analyze drawdown
    if (balance && parseFloat(balance.totalProfit.toString()) < 0) {
      const drawdownPercent = Math.abs(parseFloat(balance.totalProfit.toString())) / parseFloat(balance.initialCapital.toString());
      stressScore += drawdownPercent * 30;
    }

    // Analyze transaction frequency during losses
    const lossTransactions = transactions.filter(t => 
      parseFloat(t.totalAmount.toString()) < 0
    );
    if (lossTransactions.length > transactions.length * 0.3) {
      stressScore += 20;
    }

    return Math.min(100, Math.max(0, stressScore));
  }

  private calculateConfidenceLevel(transactions: Transaction[]): number {
    if (transactions.length === 0) return 50;

    let confidenceScore = 50;

    // Analyze transaction size consistency
    const transactionSizes = transactions.map(t => parseFloat(t.totalAmount.toString()));
    const avgSize = transactionSizes.reduce((sum, size) => sum + size, 0) / transactionSizes.length;
    const variance = transactionSizes.reduce((sum, size) => sum + Math.pow(size - avgSize, 2), 0) / transactionSizes.length;
    const coefficientOfVariation = Math.sqrt(variance) / avgSize;

    if (coefficientOfVariation < 0.3) {
      confidenceScore += 20; // Consistent sizing = confident
    } else if (coefficientOfVariation > 0.7) {
      confidenceScore -= 20; // Inconsistent sizing = less confident
    }

    // Analyze holding periods
    const avgHoldingPeriod = this.calculateAvgHoldingPeriod(transactions);
    if (avgHoldingPeriod > 30) {
      confidenceScore += 15; // Long holds = confident
    } else if (avgHoldingPeriod < 7) {
      confidenceScore -= 15; // Short holds = less confident
    }

    return Math.min(100, Math.max(0, confidenceScore));
  }

  private calculatePatienceScore(transactions: Transaction[]): number {
    if (transactions.length === 0) return 50;

    const avgHoldingPeriod = this.calculateAvgHoldingPeriod(transactions);
    
    // Score based on holding period
    if (avgHoldingPeriod > 90) return 90;
    if (avgHoldingPeriod > 60) return 75;
    if (avgHoldingPeriod > 30) return 60;
    if (avgHoldingPeriod > 14) return 45;
    if (avgHoldingPeriod > 7) return 30;
    return 15;
  }

  private calculateFomoScore(transactions: Transaction[]): number {
    if (transactions.length === 0) return 30;

    let fomoScore = 30;

    // Analyze transaction timing (buying at highs)
    const priceData = transactions.map(t => parseFloat(t.price.toString()));
    const maxPrice = Math.max(...priceData);
    const avgPrice = priceData.reduce((sum, price) => sum + price, 0) / priceData.length;
    
    const highPriceTransactions = transactions.filter(t => 
      parseFloat(t.price.toString()) > avgPrice * 1.1
    );

    fomoScore += (highPriceTransactions.length / transactions.length) * 40;

    // Analyze quick buying after price increases
    const quickBuys = this.identifyQuickBuysAfterPriceIncrease(transactions);
    fomoScore += (quickBuys / transactions.length) * 30;

    return Math.min(100, Math.max(0, fomoScore));
  }

  private calculatePanicSellingFrequency(transactions: Transaction[]): number {
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    if (sellTransactions.length === 0) return 0;

    const panicSells = sellTransactions.filter(sell => {
      // Find corresponding buy transaction
      const buyTransaction = transactions.find(buy => 
        buy.transactionType === TransactionType.BUY &&
        buy.stockId === sell.stockId &&
        new Date(buy.transactionDate) < new Date(sell.transactionDate)
      );

      if (!buyTransaction) return false;

      const holdingDays = (new Date(sell.transactionDate).getTime() - new Date(buyTransaction.transactionDate).getTime()) / (1000 * 60 * 60 * 24);
      const priceChange = (parseFloat(sell.price.toString()) - parseFloat(buyTransaction.price.toString())) / parseFloat(buyTransaction.price.toString());

      // Panic sell: quick sell at a loss
      return holdingDays < 7 && priceChange < -0.05;
    });

    return (panicSells.length / sellTransactions.length) * 100;
  }

  private calculateRecoveryTime(transactions: Transaction[]): number {
    // Calculate average time to recover from losses
    const lossTransactions = transactions.filter(t => parseFloat(t.totalAmount.toString()) < 0);
    
    if (lossTransactions.length === 0) return 0;

    let totalRecoveryDays = 0;
    let recoveryCount = 0;

    for (const loss of lossTransactions) {
      const recoveryTransaction = transactions.find(t => 
        t.transactionDate > loss.transactionDate &&
        parseFloat(t.totalAmount.toString()) > Math.abs(parseFloat(loss.totalAmount.toString()))
      );

      if (recoveryTransaction) {
        const recoveryDays = (new Date(recoveryTransaction.transactionDate).getTime() - new Date(loss.transactionDate).getTime()) / (1000 * 60 * 60 * 24);
        totalRecoveryDays += recoveryDays;
        recoveryCount++;
      }
    }

    return recoveryCount > 0 ? totalRecoveryDays / recoveryCount : 0;
  }

  private analyzeRiskAppetiteChanges(transactions: Transaction[]): any {
    if (transactions.length < 10) {
      return {
        current: 'Moderate',
        previous: 'Moderate',
        trend: 'Stable'
      };
    }

    const recent = transactions.slice(0, Math.floor(transactions.length / 2));
    const older = transactions.slice(Math.floor(transactions.length / 2));

    const recentRiskLevel = this.calculateRiskLevel(recent);
    const olderRiskLevel = this.calculateRiskLevel(older);

    let trend = 'Stable';
    if (recentRiskLevel > olderRiskLevel + 10) trend = 'Increasing';
    else if (recentRiskLevel < olderRiskLevel - 10) trend = 'Decreasing';

    return {
      current: this.getRiskLevelName(recentRiskLevel),
      previous: this.getRiskLevelName(olderRiskLevel),
      trend
    };
  }

  private identifyBehavioralPatterns(transactions: Transaction[]): any[] {
    const patterns = [];

    // Pattern 1: Overtrading
    const avgDaysBetweenTrades = this.calculateAvgDaysBetweenTrades(transactions);
    if (avgDaysBetweenTrades < 3) {
      patterns.push({
        pattern: 'Overtrading',
        description: 'Bạn giao dịch quá thường xuyên, có thể dẫn đến chi phí giao dịch cao và quyết định thiếu suy nghĩ.',
        recommendation: 'Hãy dành thời gian phân tích kỹ hơn trước khi giao dịch. Đặt ra quy tắc tối thiểu 3-5 ngày giữa các giao dịch.'
      });
    }

    // Pattern 2: Size inconsistency
    const transactionSizes = transactions.map(t => parseFloat(t.totalAmount.toString()));
    const avgSize = transactionSizes.reduce((sum, size) => sum + size, 0) / transactionSizes.length;
    const maxSize = Math.max(...transactionSizes);
    const minSize = Math.min(...transactionSizes);

    if (maxSize > avgSize * 3 || minSize < avgSize * 0.3) {
      patterns.push({
        pattern: 'Inconsistent Position Sizing',
        description: 'Kích thước giao dịch của bạn không nhất quán, có thể dẫn đến rủi ro không kiểm soát được.',
        recommendation: 'Hãy xác định kích thước vị thế cố định dựa trên tỷ lệ phần trăm vốn của bạn (ví dụ: 2-5% mỗi giao dịch).'
      });
    }

    // Pattern 3: Emotional trading
    const emotionalScore = this.calculateEmotionalTradingScore(transactions);
    if (emotionalScore > 70) {
      patterns.push({
        pattern: 'Emotional Trading',
        description: 'Bạn có xu hướng giao dịch dựa trên cảm xúc thay vì phân tích khách quan.',
        recommendation: 'Hãy tạo ra một checklist trước khi giao dịch và tuân thủ nghiêm ngặt. Tránh giao dịch khi cảm xúc không ổn định.'
      });
    }

    return patterns;
  }

  private generatePsychologicalProfile(
    emotionalScore: number,
    fearGreedScore: number,
    stressScore: number,
    confidenceScore: number,
    patienceScore: number
  ): any {
    let type = 'Balanced Investor';
    const strengths = [];
    const weaknesses = [];
    const traits = [];

    // Determine investor type
    if (patienceScore > 70 && confidenceScore > 60) {
      type = 'Value Investor';
      strengths.push('Kiên nhẫn', 'Tự tin trong phân tích');
      traits.push('Conservative', 'Long-term oriented');
    } else if (fearGreedScore > 70) {
      type = 'Momentum Trader';
      strengths.push('Nhanh nhẹn', 'Theo xu hướng tốt');
      traits.push('Aggressive', 'Short-term focused');
    } else if (emotionalScore > 70) {
      type = 'Emotional Trader';
      weaknesses.push('Giao dịch theo cảm xúc', 'Thiếu kiên nhẫn');
      traits.push('Impulsive', 'Reactive');
    }

    // Add general strengths/weaknesses based on scores
    if (confidenceScore > 70) strengths.push('Tự tin cao');
    else if (confidenceScore < 40) weaknesses.push('Thiếu tự tin');

    if (patienceScore > 70) strengths.push('Kiên nhẫn');
    else if (patienceScore < 40) weaknesses.push('Thiếu kiên nhẫn');

    if (stressScore < 40) strengths.push('Ổn định tâm lý');
    else if (stressScore > 70) weaknesses.push('Dễ bị căng thẳng');

    return {
      type,
      strengths,
      weaknesses,
      traits
    };
  }

  private mapEmotionalJourney(transactions: Transaction[], learningRecords: any[]): any[] {
    const journey = [];
    
    // Map major emotional events
    for (const transaction of transactions.slice(0, 10)) {
      const amount = parseFloat(transaction.totalAmount.toString());
      let emotion = 'Neutral';
      let trigger = 'Normal trading';
      let impact = 'Minimal';

      if (amount > 10000000) {
        emotion = 'Excitement';
        trigger = 'Large transaction';
        impact = 'High';
      } else if (amount < -5000000) {
        emotion = 'Concern';
        trigger = 'Significant loss';
        impact = 'Medium';
      }

      journey.push({
        date: transaction.transactionDate.toISOString().split('T')[0],
        emotion,
        trigger,
        impact
      });
    }

    return journey;
  }

  // Helper methods
  private calculateAvgDaysBetweenTrades(transactions: Transaction[]): number {
    if (transactions.length < 2) return 0;
    
    let totalDays = 0;
    for (let i = 0; i < transactions.length - 1; i++) {
      const days = (new Date(transactions[i].transactionDate).getTime() - new Date(transactions[i + 1].transactionDate).getTime()) / (1000 * 60 * 60 * 24);
      totalDays += days;
    }
    
    return totalDays / (transactions.length - 1);
  }

  private calculatePortfolioVolatility(transactions: Transaction[]): number {
    // Simplified volatility calculation
    const amounts = transactions.map(t => parseFloat(t.totalAmount.toString()));
    const avg = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - avg, 2), 0) / amounts.length;
    return Math.sqrt(variance) / Math.abs(avg);
  }

  private calculateAvgHoldingPeriod(transactions: Transaction[]): number {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    let totalHoldingDays = 0;
    let holdingCount = 0;

    for (const buy of buyTransactions) {
      const correspondingSell = sellTransactions.find(sell => 
        sell.stockId === buy.stockId && 
        new Date(sell.transactionDate) > new Date(buy.transactionDate)
      );

      if (correspondingSell) {
        const holdingDays = (new Date(correspondingSell.transactionDate).getTime() - new Date(buy.transactionDate).getTime()) / (1000 * 60 * 60 * 24);
        totalHoldingDays += holdingDays;
        holdingCount++;
      }
    }

    return holdingCount > 0 ? totalHoldingDays / holdingCount : 0;
  }

  private identifyQuickBuysAfterPriceIncrease(transactions: Transaction[]): number {
    // Simplified implementation
    return Math.floor(transactions.length * 0.3);
  }

  private calculateRiskLevel(transactions: Transaction[]): number {
    if (transactions.length === 0) return 50;
    
    const avgSize = transactions.reduce((sum, t) => sum + parseFloat(t.totalAmount.toString()), 0) / transactions.length;
    const maxSize = Math.max(...transactions.map(t => parseFloat(t.totalAmount.toString())));
    
    return (maxSize / avgSize) * 25;
  }

  private getRiskLevelName(riskLevel: number): string {
    if (riskLevel < 30) return 'Conservative';
    if (riskLevel < 60) return 'Moderate';
    if (riskLevel < 80) return 'Aggressive';
    return 'Very Aggressive';
  }
}
