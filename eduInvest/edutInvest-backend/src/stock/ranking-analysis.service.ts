import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { UserBalance } from './entities/user-balance.entity';
import { LearningRecord } from './entities/learning-record.entity';

@Injectable()
export class RankingAnalysisService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
  ) {}

  async analyzeRanking(userId: string): Promise<any> {
    // Get user data
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const userTransactions = await this.transactionRepository.find({ where: { userId } });
    const userPortfolio = await this.portfolioRepository.find({ where: { userId } });
    const userBalance = await this.balanceRepository.findOne({ where: { userId } });
    const userLearningRecords = await this.learningRecordRepository.find({ where: { userId } });

    // Get all students for comparison
    const allStudents = await this.userRepository.find({
      where: { role: 'student' as any },
      select: ['id', 'name', 'email']
    });

    // Calculate personal ranking
    const personalRanking = await this.calculatePersonalRanking(userId, userTransactions, userPortfolio, userBalance);
    
    // Calculate class comparison
    const classComparison = await this.calculateClassComparison(userId, allStudents);
    
    // Calculate benchmark comparison
    const benchmarkComparison = this.calculateBenchmarkComparison(userTransactions, userBalance);
    
    // Calculate peer comparison
    const peerComparison = await this.calculatePeerComparison(userId, allStudents);
    
    // Generate achievements
    const achievements = this.generateAchievements(userTransactions, userLearningRecords, userPortfolio);

    return {
      personalRanking,
      classComparison,
      benchmarkComparison,
      peerComparison,
      achievements
    };
  }

  private async calculatePersonalRanking(userId: string, transactions: Transaction[], portfolio: UserPortfolio[], balance: UserBalance): Promise<any> {
    // Calculate overall performance score
    const totalProfit = this.calculateTotalProfit(transactions);
    const roi = this.calculateROI(transactions, balance);
    const winRate = this.calculateWinRate(transactions);
    const riskScore = this.calculateRiskScore(transactions, portfolio);
    
    // Get learning records for learning frequency calculation
    const userLearningRecords = await this.learningRecordRepository.find({ where: { userId } });
    
    // Calculate overall score (0-100)
    const overallScore = this.calculateOverallScore(roi, winRate, riskScore, userLearningRecords.length);
    
    // Get all students to calculate rank and percentile
    const allStudents = await this.userRepository.find({
      where: { role: 'student' as any },
      select: ['id']
    });

    // Calculate rank and percentile based on all students' scores
    const { overallRank, percentile } = await this.calculateRankAndPercentile(userId, overallScore, allStudents);
    
    // Determine risk level
    const riskLevel = this.determineRiskLevel(riskScore);
    
    // Determine investment style
    const investmentStyle = this.determineInvestmentStyle(transactions);

    return {
      overallRank,
      percentile,
      overallScore: Math.round(overallScore * 100) / 100,
      riskLevel,
      investmentStyle
    };
  }

  private async calculateClassComparison(userId: string, allStudents: User[]): Promise<any> {
    // Get performance data for all students
    const studentScores = [];
    
    for (const student of allStudents) {
      const transactions = await this.transactionRepository.find({ where: { userId: student.id } });
      const balance = await this.balanceRepository.findOne({ where: { userId: student.id } });
      const portfolio = await this.portfolioRepository.find({ where: { userId: student.id } });
      
      if (transactions.length > 0) {
        const roi = this.calculateROI(transactions, balance);
        const winRate = this.calculateWinRate(transactions);
        const riskScore = this.calculateRiskScore(transactions, portfolio);
        const learningRecords = await this.learningRecordRepository.find({ where: { userId: student.id } });
        const score = this.calculateOverallScore(roi, winRate, riskScore, learningRecords.length);
        
        studentScores.push({
          userId: student.id,
          score: score,
          name: student.name
        });
      } else {
        // Students with no transactions get score of 0
        studentScores.push({
          userId: student.id,
          score: 0,
          name: student.name
        });
      }
    }

    // Sort by score (highest first)
    studentScores.sort((a, b) => b.score - a.score);
    
    // Find current user's position
    const currentUserIndex = studentScores.findIndex(s => s.userId === userId);
    const currentUserScore = currentUserIndex >= 0 ? studentScores[currentUserIndex].score : 0;
    
    // Calculate class average
    const classAverage = studentScores.length > 0 
      ? studentScores.reduce((sum, s) => sum + s.score, 0) / studentScores.length 
      : 0;
    
    const outperformance = currentUserScore - classAverage;
    const ranking = currentUserIndex >= 0 ? currentUserIndex + 1 : studentScores.length + 1;

    return {
      classAverage: Math.round(classAverage * 100) / 100,
      yourScore: Math.round(currentUserScore * 100) / 100,
      outperformance: Math.round(outperformance * 100) / 100,
      ranking: ranking,
      totalStudents: studentScores.length
    };
  }

  private calculateBenchmarkComparison(transactions: Transaction[], balance: UserBalance): any {
    const roi = this.calculateROI(transactions, balance);
    const vnIndexReturn = 8.3; // Mock VN-Index return
    const outperformance = roi - vnIndexReturn;
    const riskAdjustedReturn = this.calculateRiskAdjustedReturn(transactions, balance);

    return {
      yourPerformance: Math.round(roi * 100) / 100,
      vnIndex: vnIndexReturn,
      outperformance: Math.round(outperformance * 100) / 100,
      riskAdjustedReturn: Math.round(riskAdjustedReturn * 100) / 100
    };
  }

  private async calculatePeerComparison(userId: string, allStudents: User[]): Promise<any> {
    // Get similar investors (same risk level)
    const userTransactions = await this.transactionRepository.find({ where: { userId } });
    const userRiskScore = this.calculateRiskScore(userTransactions, []);
    
    const similarInvestors = [];
    
    for (const student of allStudents) {
      if (student.id === userId) continue;
      
      const transactions = await this.transactionRepository.find({ where: { userId: student.id } });
      if (transactions.length > 0) {
        const riskScore = this.calculateRiskScore(transactions, []);
        
        // Consider similar if risk score is within 20% range
        if (Math.abs(riskScore - userRiskScore) / userRiskScore <= 0.2) {
          const roi = this.calculateROI(transactions, null);
          const winRate = this.calculateWinRate(transactions);
          const learningRecords = await this.learningRecordRepository.find({ where: { userId: student.id } });
          const score = this.calculateOverallScore(roi, winRate, riskScore, learningRecords.length);
          
          similarInvestors.push({
            userId: student.id,
            score: score,
            name: student.name
          });
        }
      }
    }

    // Sort and find rank
    similarInvestors.sort((a, b) => b.score - a.score);
    
    const userTransactions2 = await this.transactionRepository.find({ where: { userId } });
    const userBalance = await this.balanceRepository.findOne({ where: { userId } });
    const userLearningRecords = await this.learningRecordRepository.find({ where: { userId } });
    const userRoi = this.calculateROI(userTransactions2, userBalance);
    const userWinRate = this.calculateWinRate(userTransactions2);
    const userScore = this.calculateOverallScore(userRoi, userWinRate, userRiskScore, userLearningRecords.length);
    
    const userRank = similarInvestors.findIndex(s => s.score < userScore) + 1;
    const averageScore = similarInvestors.length > 0 
      ? similarInvestors.reduce((sum, s) => sum + s.score, 0) / similarInvestors.length 
      : 0;

    return {
      similarInvestors: {
        count: similarInvestors.length,
        averageScore: Math.round(averageScore),
        yourRank: userRank || similarInvestors.length + 1
      }
    };
  }

  private generateAchievements(transactions: Transaction[], learningRecords: LearningRecord[], portfolio: UserPortfolio[]): any {
    const badges = [];
    const milestones = [];

    // Badges
    badges.push({
      name: 'First Investor',
      description: 'Made your first transaction',
      earned: transactions.length > 0,
      date: transactions.length > 0 ? transactions[0].transactionDate.toISOString().split('T')[0] : null
    });

    badges.push({
      name: 'First Victory',
      description: 'Had your first profitable transaction',
      earned: this.hasWinningTrades(transactions),
      date: this.getFirstWinningTradeDate(transactions)
    });

    badges.push({
      name: 'Diligent Student',
      description: 'Completed 5 or more lessons',
      earned: learningRecords.length >= 5,
      date: learningRecords.length >= 5 ? learningRecords[4].createdAt.toISOString().split('T')[0] : null
    });

    badges.push({
      name: 'Diversified Investor',
      description: 'Own at least 3 different stocks',
      earned: portfolio.length >= 3,
      date: portfolio.length >= 3 ? new Date().toISOString().split('T')[0] : null
    });

    badges.push({
      name: 'Good Risk Manager',
      description: 'Have a win rate above 70%',
      earned: this.calculateWinRate(transactions).percentage >= 70,
      date: this.calculateWinRate(transactions).percentage >= 70 ? new Date().toISOString().split('T')[0] : null
    });

    // Milestones
    milestones.push({
      title: 'New Investor',
      description: 'Made 10 transactions',
      achieved: transactions.length >= 10,
      target: '10 transactions'
    });

    milestones.push({
      title: 'Experienced Investor',
      description: 'Made 50 transactions',
      achieved: transactions.length >= 50,
      target: '50 transactions'
    });

    milestones.push({
      title: 'ROI 10%',
      description: 'Achieve 10% ROI or higher',
      achieved: this.calculateROI(transactions, null) >= 10,
      target: 'ROI 10%'
    });

    milestones.push({
      title: '100 Million Portfolio',
      description: 'Total portfolio value reaches 100 million VND',
      achieved: this.calculatePortfolioValue(portfolio) >= 100000000,
      target: '100 million VND'
    });

    return { badges, milestones };
  }

  // Helper methods
  private calculateTotalProfit(transactions: Transaction[]): number {
    let totalProfit = 0;
    transactions.forEach(transaction => {
      if (transaction.transactionType === TransactionType.BUY) {
        totalProfit -= transaction.totalAmount;
      } else if (transaction.transactionType === TransactionType.SELL) {
        totalProfit += transaction.totalAmount;
      }
    });
    return totalProfit;
  }

  private calculateROI(transactions: Transaction[], balance: UserBalance | null): number {
    const totalProfit = this.calculateTotalProfit(transactions);
    const initialBalance = balance?.initialCapital || 10000000;
    return (totalProfit / initialBalance) * 100;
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

  private calculateRiskScore(transactions: Transaction[], portfolio: UserPortfolio[]): number {
    // Calculate portfolio concentration
    const concentration = this.calculatePortfolioConcentration(portfolio);
    
    // Calculate trading frequency (higher frequency = higher risk)
    const tradingFrequency = transactions.filter(t => t.transactionType === TransactionType.BUY).length / 30;
    
    // Calculate position size variance
    const positionSizes = transactions.filter(t => t.transactionType === TransactionType.BUY).map(t => t.totalAmount);
    const variance = positionSizes.length > 1 ? this.calculateVariance(positionSizes) : 0;
    
    // Combine factors (0-100, higher = riskier)
    const riskScore = (concentration * 40) + (Math.min(tradingFrequency / 10, 1) * 30) + (Math.min(variance / 1000000, 1) * 30);
    
    return Math.min(100, Math.max(0, riskScore));
  }

  private calculateOverallScore(roi: number, winRate: { percentage: number }, riskScore: number, learningRecordsCount: number = 0): number {
    // Normalize ROI (0-100 scale, assuming -50% to +50% range)
    const normalizedROI = Math.max(0, Math.min(100, (roi + 50) * 2));
    
    // Risk-adjusted score (lower risk = higher score)
    const riskAdjustedScore = (100 - riskScore);
    
    // Weighted combination according to requirements:
    // Hiệu suất đầu tư (40%) + Kỹ năng phân tích (30%) + Quản lý rủi ro (20%) + Tần suất học tập (10%)
    const investmentPerformance = normalizedROI; // 40%
    const analyticalSkills = winRate.percentage; // 30% (using win rate as proxy for analytical skills)
    const riskManagement = riskAdjustedScore; // 20%
    const learningFrequency = Math.min(100, learningRecordsCount * 2); // 10% (based on actual learning records count)
    
    const overallScore = (investmentPerformance * 0.4) + (analyticalSkills * 0.3) + (riskManagement * 0.2) + (learningFrequency * 0.1);
    
    return Math.max(0, Math.min(100, overallScore));
  }

  private determineRiskLevel(riskScore: number): 'Conservative' | 'Moderate' | 'Aggressive' {
    if (riskScore < 33) return 'Conservative';
    if (riskScore < 67) return 'Moderate';
    return 'Aggressive';
  }

  private determineInvestmentStyle(transactions: Transaction[]): 'Value' | 'Growth' | 'Momentum' | 'Balanced' {
    // Simple heuristic based on holding period and trading frequency
    const avgHoldingPeriod = this.calculateAverageHoldingPeriod(transactions);
    const tradingFrequency = transactions.filter(t => t.transactionType === TransactionType.BUY).length / 30;
    
    if (avgHoldingPeriod > 30 && tradingFrequency < 3) return 'Value';
    if (avgHoldingPeriod < 7 && tradingFrequency > 8) return 'Momentum';
    if (avgHoldingPeriod > 14 && tradingFrequency < 5) return 'Growth';
    return 'Balanced';
  }

  private async calculateRankAndPercentile(userId: string, userScore: number, allStudents: any[]): Promise<{ overallRank: number; percentile: number }> {
    // Calculate scores for all students
    const studentScores = [];
    
    for (const student of allStudents) {
      const transactions = await this.transactionRepository.find({ where: { userId: student.id } });
      const balance = await this.balanceRepository.findOne({ where: { userId: student.id } });
      const portfolio = await this.portfolioRepository.find({ where: { userId: student.id } });
      
      if (transactions.length > 0) {
        const roi = this.calculateROI(transactions, balance);
        const winRate = this.calculateWinRate(transactions);
        const riskScore = this.calculateRiskScore(transactions, portfolio);
        const learningRecords = await this.learningRecordRepository.find({ where: { userId: student.id } });
        const score = this.calculateOverallScore(roi, winRate, riskScore, learningRecords.length);
        
        studentScores.push({
          userId: student.id,
          score: score
        });
      } else {
        // Students with no transactions get score of 0
        studentScores.push({
          userId: student.id,
          score: 0
        });
      }
    }

    // Sort by score (highest first)
    studentScores.sort((a, b) => b.score - a.score);
    
    // Find user's rank (1-based)
    const userIndex = studentScores.findIndex(s => s.userId === userId);
    const overallRank = userIndex >= 0 ? userIndex + 1 : studentScores.length + 1;
    
    // Calculate percentile
    const totalStudents = studentScores.length;
    const percentile = totalStudents > 0 ? Math.round(((totalStudents - overallRank + 1) / totalStudents) * 100) : 0;

    return { overallRank, percentile };
  }

  private calculateRiskAdjustedReturn(transactions: Transaction[], balance: UserBalance | null): number {
    const roi = this.calculateROI(transactions, balance);
    const riskScore = this.calculateRiskScore(transactions, []);
    
    // Risk-adjusted return = ROI / Risk
    return riskScore > 0 ? roi / (riskScore / 100) : roi;
  }

  private hasWinningTrades(transactions: Transaction[]): boolean {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    for (let i = 0; i < Math.min(buyTransactions.length, sellTransactions.length); i++) {
      if (sellTransactions[i].totalAmount > buyTransactions[i].totalAmount) {
        return true;
      }
    }
    return false;
  }

  private getFirstWinningTradeDate(transactions: Transaction[]): string | null {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    for (let i = 0; i < Math.min(buyTransactions.length, sellTransactions.length); i++) {
      if (sellTransactions[i].totalAmount > buyTransactions[i].totalAmount) {
        return sellTransactions[i].transactionDate.toISOString().split('T')[0];
      }
    }
    return null;
  }

  private calculatePortfolioValue(portfolio: UserPortfolio[]): number {
    return portfolio.reduce((total, position) => {
      return total + (position.quantity * position.averagePrice);
    }, 0);
  }

  private calculatePortfolioConcentration(portfolio: UserPortfolio[]): number {
    if (portfolio.length === 0) return 0;
    
    const totalValue = portfolio.reduce((sum, position) => sum + (position.quantity * position.averagePrice), 0);
    const maxPositionValue = Math.max(...portfolio.map(p => p.quantity * p.averagePrice));
    
    return totalValue > 0 ? maxPositionValue / totalValue : 0;
  }

  private calculateAverageHoldingPeriod(transactions: Transaction[]): number {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    let totalHoldingDays = 0;
    let validPairs = 0;
    
    for (let i = 0; i < Math.min(buyTransactions.length, sellTransactions.length); i++) {
      const buyDate = buyTransactions[i].transactionDate;
      const sellDate = sellTransactions[i].transactionDate;
      const holdingDays = Math.ceil((sellDate.getTime() - buyDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (holdingDays > 0) {
        totalHoldingDays += holdingDays;
        validPairs++;
      }
    }
    
    return validPairs > 0 ? totalHoldingDays / validPairs : 0;
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return variance;
  }
}
