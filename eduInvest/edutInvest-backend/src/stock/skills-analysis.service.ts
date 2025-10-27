import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { LearningRecord } from './entities/learning-record.entity';
import { StockNews } from './entities/stock-news.entity';
import { StockFinancials } from './entities/stock-financials.entity';

@Injectable()
export class SkillsAnalysisService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
    @InjectRepository(StockNews)
    private stockNewsRepository: Repository<StockNews>,
    @InjectRepository(StockFinancials)
    private stockFinancialsRepository: Repository<StockFinancials>,
  ) {}

  async analyzeSkills(userId: string): Promise<any> {
    // Get user data
    const transactions = await this.transactionRepository.find({
      where: { userId },
      order: { transactionDate: 'DESC' }
    });

    const portfolio = await this.portfolioRepository.find({
      where: { userId },
      relations: ['stock']
    });

    const learningRecords = await this.learningRecordRepository.find({
      where: { userId }
    });

    // Analyze each skill area
    const fundamentalAnalysis = this.analyzeFundamentalAnalysis(transactions, learningRecords);
    const technicalAnalysis = this.analyzeTechnicalAnalysis(transactions);
    const riskManagement = this.analyzeRiskManagement(transactions, portfolio);
    const newsAnalysis = this.analyzeNewsAnalysis(transactions, learningRecords);

    // Skill breakdown
    const skillBreakdown = this.analyzeSkillBreakdown(transactions, portfolio);
    
    // Skill development recommendations
    const skillDevelopment = this.generateSkillDevelopment(fundamentalAnalysis, technicalAnalysis, riskManagement, newsAnalysis);

    return {
      skillScores: {
        fundamentalAnalysis,
        technicalAnalysis,
        riskManagement,
        newsAnalysis
      },
      skillBreakdown,
      skillDevelopment
    };
  }

  private analyzeFundamentalAnalysis(transactions: Transaction[], learningRecords: LearningRecord[]): any {
    const financialRedFlags = learningRecords.filter(r => r.type === 'financial_red_flag').length;
    const totalFinancialDecisions = transactions.filter(t => t.transactionType === TransactionType.BUY).length;
    
    let score = 70; // Base score
    
    // Deduct points for financial red flags
    if (financialRedFlags > 0) {
      score -= (financialRedFlags / totalFinancialDecisions) * 30;
    }
    
    // Add points for good decisions (no red flags)
    const goodDecisions = totalFinancialDecisions - financialRedFlags;
    if (goodDecisions > 0) {
      score += Math.min((goodDecisions / totalFinancialDecisions) * 20, 20);
    }

    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      description: this.getScoreDescription(score),
      improvements: this.getFundamentalImprovements(score, financialRedFlags)
    };
  }

  private analyzeTechnicalAnalysis(transactions: Transaction[]): any {
    // Analyze trading patterns and timing
    const trades = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const avgHoldingPeriod = this.calculateAverageHoldingPeriod(transactions);
    
    let score = 60; // Base score
    
    // Score based on holding period (longer is better for technical analysis)
    if (avgHoldingPeriod > 30) score += 20;
    else if (avgHoldingPeriod > 14) score += 10;
    else if (avgHoldingPeriod < 7) score -= 20;
    
    // Score based on trading frequency (moderate is better)
    const tradingFrequency = trades.length / 30; // trades per month
    if (tradingFrequency > 10) score -= 15; // Too frequent
    else if (tradingFrequency < 2) score -= 10; // Too infrequent
    else if (tradingFrequency >= 2 && tradingFrequency <= 5) score += 10;

    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      description: this.getScoreDescription(score),
      improvements: this.getTechnicalImprovements(score, avgHoldingPeriod, tradingFrequency)
    };
  }

  private analyzeRiskManagement(transactions: Transaction[], portfolio: UserPortfolio[]): any {
    const portfolioConcentration = this.calculatePortfolioConcentration(portfolio);
    const positionSizing = this.analyzePositionSizing(transactions);
    
    let score = 65; // Base score
    
    // Deduct points for high concentration
    if (portfolioConcentration > 0.5) score -= 25;
    else if (portfolioConcentration > 0.3) score -= 15;
    else if (portfolioConcentration < 0.2) score += 10;
    
    // Score position sizing consistency
    score += positionSizing.consistency * 20;

    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      description: this.getScoreDescription(score),
      improvements: this.getRiskManagementImprovements(score, portfolioConcentration, positionSizing)
    };
  }

  private analyzeNewsAnalysis(transactions: Transaction[], learningRecords: LearningRecord[]): any {
    const newsRedFlags = learningRecords.filter(r => r.type === 'news_red_flag').length;
    const totalDecisions = transactions.filter(t => t.transactionType === TransactionType.BUY).length;
    
    let score = 70; // Base score
    
    // Deduct points for news red flags
    if (newsRedFlags > 0) {
      score -= (newsRedFlags / totalDecisions) * 35;
    }
    
    // Add points for good news analysis
    const goodNewsDecisions = totalDecisions - newsRedFlags;
    if (goodNewsDecisions > 0) {
      score += Math.min((goodNewsDecisions / totalDecisions) * 25, 25);
    }

    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      description: this.getScoreDescription(score),
      improvements: this.getNewsAnalysisImprovements(score, newsRedFlags)
    };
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

  private calculatePortfolioConcentration(portfolio: UserPortfolio[]): number {
    if (portfolio.length === 0) return 0;
    
    const totalValue = portfolio.reduce((sum, position) => sum + (position.quantity * position.averagePrice), 0);
    const maxPositionValue = Math.max(...portfolio.map(p => p.quantity * p.averagePrice));
    
    return totalValue > 0 ? maxPositionValue / totalValue : 0;
  }

  private analyzePositionSizing(transactions: Transaction[]): any {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const amounts = buyTransactions.map(t => t.totalAmount);
    
    if (amounts.length === 0) return { consistency: 0, average: 0, variance: 0 };
    
    const average = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - average, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const consistency = stdDev > 0 ? Math.max(0, 1 - (stdDev / average)) : 1;
    
    return { consistency, average, variance };
  }

  private analyzeSkillBreakdown(transactions: Transaction[], portfolio: UserPortfolio[]): any {
    const portfolioConcentration = this.calculatePortfolioConcentration(portfolio);
    const positionSizing = this.analyzePositionSizing(transactions);
    const avgHoldingPeriod = this.calculateAverageHoldingPeriod(transactions);
    const tradingFrequency = transactions.filter(t => t.transactionType === TransactionType.BUY).length / 30;

    return {
      diversification: {
        score: Math.round((1 - portfolioConcentration) * 100),
        portfolioConcentration: Math.round(portfolioConcentration * 100),
        recommendations: this.getDiversificationRecommendations(portfolioConcentration)
      },
      positionSizing: {
        score: Math.round(positionSizing.consistency * 100),
        consistency: Math.round(positionSizing.consistency * 100),
        recommendations: this.getPositionSizingRecommendations(positionSizing.consistency)
      },
      holdingPeriod: {
        score: this.scoreHoldingPeriod(avgHoldingPeriod),
        averageDays: Math.round(avgHoldingPeriod),
        recommendations: this.getHoldingPeriodRecommendations(avgHoldingPeriod)
      },
      tradingFrequency: {
        score: this.scoreTradingFrequency(tradingFrequency),
        tradesPerMonth: Math.round(tradingFrequency),
        recommendations: this.getTradingFrequencyRecommendations(tradingFrequency)
      }
    };
  }

  private generateSkillDevelopment(fundamentalAnalysis: any, technicalAnalysis: any, riskManagement: any, newsAnalysis: any): any {
    const completed = [];
    const inProgress = [];
    const recommended = [];

    // Determine completed skills (score > 80)
    if (fundamentalAnalysis.score > 80) completed.push('Phân tích cơ bản');
    if (technicalAnalysis.score > 80) completed.push('Phân tích kỹ thuật');
    if (riskManagement.score > 80) completed.push('Quản lý rủi ro');
    if (newsAnalysis.score > 80) completed.push('Phân tích tin tức');

    // Determine in-progress skills (score 60-80)
    if (fundamentalAnalysis.score >= 60 && fundamentalAnalysis.score <= 80) inProgress.push('Phân tích cơ bản');
    if (technicalAnalysis.score >= 60 && technicalAnalysis.score <= 80) inProgress.push('Phân tích kỹ thuật');
    if (riskManagement.score >= 60 && riskManagement.score <= 80) inProgress.push('Quản lý rủi ro');
    if (newsAnalysis.score >= 60 && newsAnalysis.score <= 80) inProgress.push('Phân tích tin tức');

    // Determine recommended skills (score < 60)
    if (fundamentalAnalysis.score < 60) recommended.push('Phân tích cơ bản');
    if (technicalAnalysis.score < 60) recommended.push('Phân tích kỹ thuật');
    if (riskManagement.score < 60) recommended.push('Quản lý rủi ro');
    if (newsAnalysis.score < 60) recommended.push('Phân tích tin tức');

    return { completed, inProgress, recommended };
  }

  // Helper methods for scoring and recommendations
  private getScoreDescription(score: number): string {
    if (score >= 80) return 'Xuất sắc';
    if (score >= 60) return 'Tốt';
    if (score >= 40) return 'Trung bình';
    return 'Cần cải thiện';
  }

  private scoreHoldingPeriod(avgDays: number): number {
    if (avgDays > 30) return 90;
    if (avgDays > 14) return 70;
    if (avgDays > 7) return 50;
    return 30;
  }

  private scoreTradingFrequency(frequency: number): number {
    if (frequency >= 2 && frequency <= 5) return 90;
    if (frequency >= 1 && frequency <= 8) return 70;
    if (frequency > 10) return 30;
    return 50;
  }

  // Recommendation methods
  private getFundamentalImprovements(score: number, redFlags: number): string[] {
    const improvements = [];
    if (score < 60) improvements.push('Học cách đọc báo cáo tài chính');
    if (redFlags > 0) improvements.push('Kiểm tra kỹ các chỉ số tài chính trước khi đầu tư');
    improvements.push('Nghiên cứu về các tỷ số tài chính quan trọng');
    return improvements;
  }

  private getTechnicalImprovements(score: number, avgHolding: number, frequency: number): string[] {
    const improvements = [];
    if (avgHolding < 7) improvements.push('Tăng thời gian nắm giữ để phân tích kỹ thuật');
    if (frequency > 10) improvements.push('Giảm tần suất giao dịch');
    improvements.push('Học về các chỉ báo kỹ thuật cơ bản');
    return improvements;
  }

  private getRiskManagementImprovements(score: number, concentration: number, positionSizing: any): string[] {
    const improvements = [];
    if (concentration > 0.3) improvements.push('Đa dạng hóa danh mục đầu tư');
    if (positionSizing.consistency < 0.7) improvements.push('Cân bằng quy mô vị thế');
    improvements.push('Áp dụng quy tắc 2% rủi ro');
    return improvements;
  }

  private getNewsAnalysisImprovements(score: number, redFlags: number): string[] {
    const improvements = [];
    if (redFlags > 0) improvements.push('Kiểm tra độ tin cậy của nguồn tin');
    improvements.push('Phân biệt tin tức thực và tin đồn');
    improvements.push('Theo dõi xu hướng tin tức dài hạn');
    return improvements;
  }

  private getDiversificationRecommendations(concentration: number): string[] {
    if (concentration > 0.5) return ['Đa dạng hóa ngay lập tức', 'Giới hạn 20% cho mỗi cổ phiếu'];
    if (concentration > 0.3) return ['Thêm 2-3 cổ phiếu khác', 'Cân bằng danh mục'];
    return ['Duy trì đa dạng hóa tốt', 'Xem xét thêm ngành mới'];
  }

  private getPositionSizingRecommendations(consistency: number): string[] {
    if (consistency < 0.5) return ['Sử dụng quy tắc cố định', 'Tính toán trước khi giao dịch'];
    if (consistency < 0.7) return ['Cải thiện tính nhất quán', 'Theo dõi quy mô vị thế'];
    return ['Duy trì quy mô vị thế tốt', 'Tối ưu hóa thêm'];
  }

  private getHoldingPeriodRecommendations(avgDays: number): string[] {
    if (avgDays < 7) return ['Tăng thời gian nắm giữ', 'Tránh giao dịch ngắn hạn'];
    if (avgDays < 14) return ['Cân nhắc nắm giữ dài hơn', 'Phân tích xu hướng'];
    return ['Duy trì thời gian nắm giữ hợp lý', 'Tối ưu hóa điểm ra'];
  }

  private getTradingFrequencyRecommendations(frequency: number): string[] {
    if (frequency > 10) return ['Giảm tần suất giao dịch', 'Tập trung vào chất lượng'];
    if (frequency < 2) return ['Tăng hoạt động giao dịch', 'Tìm cơ hội tốt hơn'];
    return ['Duy trì tần suất hợp lý', 'Tối ưu hóa thời điểm'];
  }
}
