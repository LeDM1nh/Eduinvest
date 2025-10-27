import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { UserBalance } from './entities/user-balance.entity';
import { LearningRecord, LearningRecordType } from './entities/learning-record.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class RecommendationsAnalysisService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(UserPortfolio)
    private portfolioRepository: Repository<UserPortfolio>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async analyzeRecommendations(userId: string): Promise<any> {
    // Get user data
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const transactions = await this.transactionRepository.find({ where: { userId } });
    const portfolio = await this.portfolioRepository.find({ where: { userId } });
    const balance = await this.balanceRepository.findOne({ where: { userId } });
    const learningRecords = await this.learningRecordRepository.find({ where: { userId } });

    // Generate personalized recommendations
    const personalizedRecommendations = this.generatePersonalizedRecommendations(
      transactions, portfolio, balance, learningRecords
    );
    
    // Generate learning path
    const learningPath = this.generateLearningPath(transactions, learningRecords);
    
    // Generate practice exercises
    const practiceExercises = this.generatePracticeExercises(transactions, learningRecords);
    
    // Generate case studies
    const caseStudies = this.generateCaseStudies(transactions, learningRecords);
    
    // Generate improvement plan
    const improvementPlan = this.generateImprovementPlan(transactions, learningRecords);

    return {
      personalizedRecommendations,
      learningPath,
      practiceExercises,
      caseStudies,
      improvementPlan
    };
  }

  private generatePersonalizedRecommendations(
    transactions: Transaction[], 
    portfolio: UserPortfolio[], 
    balance: UserBalance | null, 
    learningRecords: LearningRecord[]
  ): any[] {
    const recommendations = [];

    // Analyze performance
    const totalProfit = this.calculateTotalProfit(transactions);
    const roi = this.calculateROI(transactions, balance);
    const winRate = this.calculateWinRate(transactions);
    const riskScore = this.calculateRiskScore(transactions, portfolio);

    // High Priority Recommendations
    if (roi < 0) {
      recommendations.push({
        priority: 'High',
        category: 'Performance',
        title: 'Cải thiện hiệu suất đầu tư',
        description: 'Hiện tại bạn đang có lỗ. Hãy tạm dừng giao dịch và nghiên cứu kỹ hơn.',
        actionItems: [
          'Tạm dừng giao dịch mới',
          'Phân tích các giao dịch thua lỗ',
          'Học về quản lý rủi ro cơ bản',
          'Thực hành với số tiền nhỏ'
        ],
        estimatedTime: '2-4 tuần',
        difficulty: 'Medium'
      });
    }

    if (winRate.percentage < 50) {
      recommendations.push({
        priority: 'High',
        category: 'Strategy',
        title: 'Cải thiện tỷ lệ thắng',
        description: 'Tỷ lệ thắng của bạn thấp. Cần cải thiện chiến lược đầu tư.',
        actionItems: [
          'Học cách phân tích cơ bản',
          'Sử dụng stop-loss',
          'Tránh FOMO trading',
          'Tập trung vào chất lượng thay vì số lượng'
        ],
        estimatedTime: '1-2 tháng',
        difficulty: 'Medium'
      });
    }

    if (riskScore > 70) {
      recommendations.push({
        priority: 'High',
        category: 'Risk Management',
        title: 'Giảm rủi ro danh mục',
        description: 'Mức độ rủi ro của bạn quá cao. Cần đa dạng hóa và quản lý rủi ro tốt hơn.',
        actionItems: [
          'Đa dạng hóa danh mục',
          'Giới hạn 5% vốn cho mỗi cổ phiếu',
          'Sử dụng quy tắc 2% rủi ro',
          'Tránh đặt cược lớn'
        ],
        estimatedTime: '1-2 tuần',
        difficulty: 'Easy'
      });
    }

    // Medium Priority Recommendations
    const financialRedFlags = learningRecords.filter(r => r.type === LearningRecordType.FINANCIAL_RED_FLAG).length;
    if (financialRedFlags > 0) {
      recommendations.push({
        priority: 'Medium',
        category: 'Education',
        title: 'Cải thiện phân tích tài chính',
        description: `Bạn đã mắc ${financialRedFlags} lỗi về phân tích tài chính. Cần học thêm về báo cáo tài chính.`,
        actionItems: [
          'Học đọc báo cáo tài chính',
          'Hiểu các chỉ số P/E, ROE, ROA',
          'Phân tích xu hướng tăng trưởng',
          'Kiểm tra nợ của công ty'
        ],
        estimatedTime: '2-3 tuần',
        difficulty: 'Medium'
      });
    }

    const newsRedFlags = learningRecords.filter(r => r.type === LearningRecordType.NEWS_RED_FLAG).length;
    if (newsRedFlags > 0) {
      recommendations.push({
        priority: 'Medium',
        category: 'News Analysis',
        title: 'Cải thiện phân tích tin tức',
        description: `Bạn đã mắc ${newsRedFlags} lỗi về phân tích tin tức. Cần học cách phân biệt tin thật và tin đồn.`,
        actionItems: [
          'Kiểm tra nguồn tin',
          'Phân biệt tin tức và tin đồn',
          'Theo dõi xu hướng dài hạn',
          'Tránh phản ứng thái quá'
        ],
        estimatedTime: '1-2 tuần',
        difficulty: 'Easy'
      });
    }

    // Low Priority Recommendations
    if (portfolio.length < 3) {
      recommendations.push({
        priority: 'Low',
        category: 'Diversification',
        title: 'Đa dạng hóa danh mục',
        description: 'Danh mục của bạn chưa đa dạng. Hãy thêm các cổ phiếu từ các ngành khác nhau.',
        actionItems: [
          'Nghiên cứu các ngành khác',
          'Thêm 2-3 cổ phiếu mới',
          'Cân bằng giữa các ngành',
          'Theo dõi tương quan giữa các cổ phiếu'
        ],
        estimatedTime: '1 tuần',
        difficulty: 'Easy'
      });
    }

    if (transactions.length < 10) {
      recommendations.push({
        priority: 'Low',
        category: 'Experience',
        title: 'Tăng kinh nghiệm giao dịch',
        description: 'Bạn cần thực hành nhiều hơn để tích lũy kinh nghiệm.',
        actionItems: [
          'Thực hiện giao dịch nhỏ',
          'Theo dõi thị trường hàng ngày',
          'Ghi chép nhật ký giao dịch',
          'Học từ các giao dịch'
        ],
        estimatedTime: 'Ongoing',
        difficulty: 'Easy'
      });
    }

    return recommendations;
  }

  private generateLearningPath(transactions: Transaction[], learningRecords: LearningRecord[]): any {
    // Determine current level
    const totalTrades = transactions.length;
    const redFlagsCount = learningRecords.length;
    const winRate = this.calculateWinRate(transactions);
    
    let currentLevel = 'Beginner';
    let nextLevel = 'Intermediate';
    
    if (totalTrades > 50 && winRate.percentage > 60 && redFlagsCount < 5) {
      currentLevel = 'Intermediate';
      nextLevel = 'Advanced';
    } else if (totalTrades > 100 && winRate.percentage > 70 && redFlagsCount < 3) {
      currentLevel = 'Advanced';
      nextLevel = 'Expert';
    }

    // Generate required skills for next level
    const requiredSkills = this.getRequiredSkillsForLevel(nextLevel);
    
    // Generate courses
    const courses = this.generateCoursesForLevel(nextLevel, learningRecords);

    return {
      currentLevel,
      nextLevel,
      requiredSkills,
      courses
    };
  }

  private generatePracticeExercises(transactions: Transaction[], learningRecords: LearningRecord[]): any[] {
    const exercises = [];

    // Analyze weaknesses
    const financialRedFlags = learningRecords.filter(r => r.type === LearningRecordType.FINANCIAL_RED_FLAG).length;
    const newsRedFlags = learningRecords.filter(r => r.type === LearningRecordType.NEWS_RED_FLAG).length;
    const analystRedFlags = learningRecords.filter(r => r.type === LearningRecordType.ANALYST_RED_FLAG).length;

    if (financialRedFlags > 0) {
      exercises.push({
        title: 'Phân tích báo cáo tài chính',
        description: 'Thực hành phân tích báo cáo tài chính của 3 công ty',
        type: 'Case Study',
        duration: '2 giờ',
        skill: 'Phân tích tài chính'
      });
    }

    if (newsRedFlags > 0) {
      exercises.push({
        title: 'Phân tích tin tức thị trường',
        description: 'Đọc và phân tích 10 tin tức thị trường, xác định tác động đến giá cổ phiếu',
        type: 'Simulation',
        duration: '1 giờ',
        skill: 'Phân tích tin tức'
      });
    }

    if (analystRedFlags > 0) {
      exercises.push({
        title: 'Đánh giá khuyến nghị nhà phân tích',
        description: 'So sánh khuyến nghị của 5 nhà phân tích cho cùng 1 cổ phiếu',
        type: 'Quiz',
        duration: '30 phút',
        skill: 'Phân tích khuyến nghị'
      });
    }

    // General exercises
    exercises.push({
      title: 'Mô phỏng giao dịch',
      description: 'Thực hiện 20 giao dịch mô phỏng với 1 triệu VND',
      type: 'Simulation',
      duration: '1 tuần',
      skill: 'Giao dịch tổng hợp'
    });

    exercises.push({
      title: 'Quản lý rủi ro',
      description: 'Tính toán và áp dụng stop-loss cho 5 cổ phiếu trong danh mục',
      type: 'Case Study',
      duration: '1 giờ',
      skill: 'Quản lý rủi ro'
    });

    return exercises;
  }

  private generateCaseStudies(transactions: Transaction[], learningRecords: LearningRecord[]): any[] {
    const caseStudies = [];

    // Generate case studies based on user's mistakes
    const redFlagTypes = [...new Set(learningRecords.map(r => r.type))];

    redFlagTypes.forEach(type => {
      switch (type) {
        case LearningRecordType.FINANCIAL_RED_FLAG:
          caseStudies.push({
            title: 'Case Study: Đầu tư vào công ty có vấn đề tài chính',
            description: 'Phân tích trường hợp đầu tư vào công ty có tỷ lệ nợ cao và ROE giảm',
            difficulty: 'Medium',
            relevantSkills: ['Phân tích tài chính', 'Quản lý rủi ro'],
            estimatedTime: '2 giờ'
          });
          break;
        case LearningRecordType.NEWS_RED_FLAG:
          caseStudies.push({
            title: 'Case Study: Phản ứng thái quá với tin tức',
            description: 'Phân tích trường hợp bán cổ phiếu do tin đồn không chính xác',
            difficulty: 'Easy',
            relevantSkills: ['Phân tích tin tức', 'Tâm lý đầu tư'],
            estimatedTime: '1 giờ'
          });
          break;
        case LearningRecordType.ANALYST_RED_FLAG:
          caseStudies.push({
            title: 'Case Study: Tin tưởng khuyến nghị nhà phân tích',
            description: 'Phân tích trường hợp đầu tư theo khuyến nghị mà không tự phân tích',
            difficulty: 'Medium',
            relevantSkills: ['Phân tích khuyến nghị', 'Tư duy độc lập'],
            estimatedTime: '1.5 giờ'
          });
          break;
      }
    });

    // Add general case studies
    caseStudies.push({
      title: 'Case Study: Đa dạng hóa danh mục',
      description: 'Xây dựng danh mục đầu tư đa dạng cho nhà đầu tư mới',
      difficulty: 'Easy',
      relevantSkills: ['Đa dạng hóa', 'Quản lý danh mục'],
      estimatedTime: '1 giờ'
    });

    caseStudies.push({
      title: 'Case Study: Quản lý rủi ro trong thị trường biến động',
      description: 'Chiến lược bảo vệ danh mục trong thời kỳ thị trường giảm',
      difficulty: 'Hard',
      relevantSkills: ['Quản lý rủi ro', 'Chiến lược đầu tư'],
      estimatedTime: '3 giờ'
    });

    return caseStudies;
  }

  private generateImprovementPlan(transactions: Transaction[], learningRecords: LearningRecord[]): any {
    const plan = {
      week1: [],
      week2: [],
      week3: [],
      week4: [],
      monthlyGoal: ''
    };

    // Week 1: Assessment and Basics
    plan.week1 = [
      'Đánh giá lại tất cả giao dịch thua lỗ',
      'Học quy tắc quản lý rủi ro cơ bản',
      'Thiết lập stop-loss cho tất cả vị thế',
      'Đọc 3 bài báo về đầu tư cơ bản'
    ];

    // Week 2: Skill Development
    plan.week2 = [
      'Học cách đọc báo cáo tài chính',
      'Thực hành phân tích 2 cổ phiếu',
      'Theo dõi tin tức thị trường hàng ngày',
      'Ghi chép nhật ký giao dịch'
    ];

    // Week 3: Practice
    plan.week3 = [
      'Thực hiện 5 giao dịch mô phỏng',
      'Áp dụng kiến thức đã học',
      'Phân tích kết quả giao dịch',
      'Điều chỉnh chiến lược nếu cần'
    ];

    // Week 4: Review and Planning
    plan.week4 = [
      'Đánh giá kết quả tháng',
      'Xác định điểm mạnh và yếu',
      'Lập kế hoạch tháng tiếp theo',
      'Đặt mục tiêu cụ thể'
    ];

    // Monthly goal
    const winRate = this.calculateWinRate(transactions);
    if (winRate.percentage < 50) {
      plan.monthlyGoal = 'Đạt tỷ lệ thắng 60% trở lên';
    } else if (winRate.percentage < 70) {
      plan.monthlyGoal = 'Đạt tỷ lệ thắng 70% trở lên và ROI dương';
    } else {
      plan.monthlyGoal = 'Duy trì hiệu suất và giảm số lần mắc lỗi';
    }

    return plan;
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
    const concentration = this.calculatePortfolioConcentration(portfolio);
    const tradingFrequency = transactions.filter(t => t.transactionType === TransactionType.BUY).length / 30;
    const riskScore = (concentration * 40) + (Math.min(tradingFrequency / 10, 1) * 30) + 30;
    return Math.min(100, Math.max(0, riskScore));
  }

  private calculatePortfolioConcentration(portfolio: UserPortfolio[]): number {
    if (portfolio.length === 0) return 0;
    
    const totalValue = portfolio.reduce((sum, position) => sum + (position.quantity * position.averagePrice), 0);
    const maxPositionValue = Math.max(...portfolio.map(p => p.quantity * p.averagePrice));
    
    return totalValue > 0 ? maxPositionValue / totalValue : 0;
  }

  private getRequiredSkillsForLevel(level: string): string[] {
    switch (level) {
      case 'Intermediate':
        return [
          'Phân tích cơ bản cơ bản',
          'Quản lý rủi ro',
          'Đọc báo cáo tài chính',
          'Phân tích xu hướng'
        ];
      case 'Advanced':
        return [
          'Phân tích kỹ thuật',
          'Phân tích ngành',
          'Quản lý danh mục',
          'Tâm lý đầu tư'
        ];
      case 'Expert':
        return [
          'Phân tích định giá',
          'Chiến lược phức tạp',
          'Quản lý rủi ro nâng cao',
          'Phân tích macro'
        ];
      default:
        return [
          'Kiến thức đầu tư cơ bản',
          'Quản lý rủi ro cơ bản',
          'Đọc hiểu thị trường'
        ];
    }
  }

  private generateCoursesForLevel(level: string, learningRecords: LearningRecord[]): any[] {
    const courses = [];
    
    // Add courses based on user's weak areas
    const redFlagTypes = [...new Set(learningRecords.map(r => r.type))];
    
    if (redFlagTypes.includes(LearningRecordType.FINANCIAL_RED_FLAG)) {
      courses.push({
        title: 'Phân tích báo cáo tài chính cho người mới',
        description: 'Học cách đọc và hiểu báo cáo tài chính',
        duration: '4 tuần',
        difficulty: 'Beginner',
        url: '/courses/financial-analysis-basics'
      });
    }
    
    if (redFlagTypes.includes(LearningRecordType.NEWS_RED_FLAG)) {
      courses.push({
        title: 'Phân tích tin tức thị trường',
        description: 'Cách phân biệt tin thật và tin đồn',
        duration: '2 tuần',
        difficulty: 'Beginner',
        url: '/courses/news-analysis'
      });
    }

    // Add level-specific courses
    switch (level) {
      case 'Intermediate':
        courses.push(
          {
            title: 'Quản lý rủi ro trong đầu tư',
            description: 'Các kỹ thuật quản lý rủi ro cơ bản',
            duration: '3 tuần',
            difficulty: 'Intermediate',
            url: '/courses/risk-management'
          },
          {
            title: 'Phân tích xu hướng thị trường',
            description: 'Nhận biết và theo dõi xu hướng',
            duration: '2 tuần',
            difficulty: 'Intermediate',
            url: '/courses/trend-analysis'
          }
        );
        break;
      case 'Advanced':
        courses.push(
          {
            title: 'Phân tích kỹ thuật nâng cao',
            description: 'Các chỉ báo kỹ thuật phức tạp',
            duration: '6 tuần',
            difficulty: 'Advanced',
            url: '/courses/technical-analysis-advanced'
          },
          {
            title: 'Quản lý danh mục chuyên nghiệp',
            description: 'Chiến lược đa dạng hóa và tối ưu hóa',
            duration: '4 tuần',
            difficulty: 'Advanced',
            url: '/courses/portfolio-management'
          }
        );
        break;
    }

    return courses;
  }
}
