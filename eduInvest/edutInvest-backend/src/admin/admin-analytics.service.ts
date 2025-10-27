import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User, UserRole, UserStatus } from '../user/entities/user.entity';
import { Transaction, TransactionType } from '../stock/entities/transaction.entity';
import { UserPortfolio } from '../stock/entities/user-portfolio.entity';
import { UserBalance } from '../stock/entities/user-balance.entity';
import { LearningRecord, LearningRecordType, LearningRecordStatus } from '../stock/entities/learning-record.entity';
import { Stock } from '../stock/entities/stock.entity';

@Injectable()
export class AdminAnalyticsService {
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
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  // 1. Student Trading Activity Analytics (Enhanced version with filters)
  async getTradingActivity(
    period?: string, 
    studentType?: string, 
    tradeType?: string, 
    startDate?: Date, 
    endDate?: Date
  ): Promise<any> {
    // Calculate date range based on period
    let actualStartDate = startDate;
    let actualEndDate = endDate;
    
    if (period && !startDate && !endDate) {
      const now = new Date();
      actualEndDate = now;
      
      switch (period) {
        case '7d':
          actualStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          actualStartDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          actualStartDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
    }
    
    const dateFilter = this.buildDateFilter(actualStartDate, actualEndDate);
    
    // Get all students with filters
    let studentQuery = this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.STUDENT });
    
    if (studentType && studentType !== 'all') {
      if (studentType === 'active') {
        studentQuery = studentQuery.andWhere('user.status = :status', { status: UserStatus.ACTIVE });
      } else if (studentType === 'inactive') {
        studentQuery = studentQuery.andWhere('user.status = :status', { status: UserStatus.INACTIVE });
      }
    }
    
    const allStudents = await studentQuery.getMany();

    // Get trading data with trade type filter
    let transactionQuery = this.transactionRepository
      .createQueryBuilder('transaction')
      .where(dateFilter);
    
    if (tradeType && tradeType !== 'all') {
      if (tradeType === 'buy') {
        transactionQuery = transactionQuery.andWhere('transaction.transactionType = :type', { type: 'BUY' });
      } else if (tradeType === 'sell') {
        transactionQuery = transactionQuery.andWhere('transaction.transactionType = :type', { type: 'SELL' });
      }
    }
    
    const transactions = await transactionQuery.getMany();

    // Get active traders (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activeTraders = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('DISTINCT transaction.userId')
      .where('transaction.transactionDate >= :date', { date: thirtyDaysAgo })
      .getRawMany();

    // Get new traders (this month)
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const newTraders = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('DISTINCT transaction.userId')
      .where('transaction.transactionDate >= :date', { date: thisMonth })
      .getRawMany();

    // Calculate metrics
    const totalTrades = transactions.length;
    const totalVolume = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const averageTradesPerStudent = allStudents.length > 0 ? totalTrades / allStudents.length : 0;
    const averageTradeSize = totalTrades > 0 ? totalVolume / totalTrades : 0;

    // Get most active student
    const studentTradeCounts = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('transaction.userId')
      .addSelect('COUNT(*)', 'trade_count')
      .addSelect('SUM(transaction.totalAmount)', 'total_volume')
      .addSelect('user.name', 'name')
      .addSelect('user.email', 'email')
      .leftJoin('transaction.user', 'user')
      .where(dateFilter)
      .groupBy('transaction.userId, user.name, user.email')
      .orderBy('COUNT(*)', 'DESC')
      .limit(1)
      .getRawOne();

    // Trading patterns
    const hourlyDistribution = await this.getHourlyDistribution(transactions);
    const dailyDistribution = await this.getDailyDistribution(transactions);
    const monthlyTrend = await this.getMonthlyTrend();

    // Top trading students
    const topTradingStudents = await this.getTopTradingStudents(transactions);

    // Trading volume by period
    const volumeByPeriod = this.calculateVolumeByPeriod(transactions, period);

    // Student engagement metrics
    const engagementMetrics = this.calculateEngagementMetrics(allStudents, transactions);

    return {
      filters: {
        period: period || '30d',
        studentType: studentType || 'all',
        tradeType: tradeType || 'all',
        dateRange: {
          start: actualStartDate?.toISOString(),
          end: actualEndDate?.toISOString()
        }
      },
      overview: {
        totalStudents: allStudents.length,
        activeTraders: activeTraders.length,
        newTraders: newTraders.length,
        inactiveTraders: allStudents.length - activeTraders.length
      },
      tradingMetrics: {
        totalTrades,
        totalVolume,
        averageTradesPerStudent: Math.round(averageTradesPerStudent * 100) / 100,
        averageTradeSize: Math.round(averageTradeSize),
        mostActiveStudent: studentTradeCounts ? {
          name: studentTradeCounts.name,
          email: studentTradeCounts.email,
          totalTrades: parseInt(studentTradeCounts.trade_count),
          totalVolume: parseFloat(studentTradeCounts.total_volume)
        } : null
      },
      tradingPatterns: {
        hourlyDistribution,
        dailyDistribution,
        monthlyTrend
      },
      volumeByPeriod,
      engagementMetrics,
      topTradingStudents
    };
  }

  // Original method (keeping for backward compatibility)
  async getStudentTradingActivity(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = this.buildDateFilter(startDate, endDate);
    
    // Get all students
    const allStudents = await this.userRepository.find({
      where: { role: UserRole.STUDENT },
      select: ['id', 'name', 'email', 'createdAt']
    });

    // Get trading data
    const transactions = await this.transactionRepository.find({
      where: dateFilter,
      relations: ['user', 'stock']
    });

    // Get active traders (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activeTraders = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('DISTINCT transaction.userId')
      .where('transaction.transactionDate >= :date', { date: thirtyDaysAgo })
      .getRawMany();

    // Get new traders (this month)
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const newTraders = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('DISTINCT transaction.userId')
      .where('transaction.transactionDate >= :date', { date: thisMonth })
      .getRawMany();

    // Calculate metrics
    const totalTrades = transactions.length;
    const totalVolume = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const averageTradesPerStudent = allStudents.length > 0 ? totalTrades / allStudents.length : 0;
    const averageTradeSize = totalTrades > 0 ? totalVolume / totalTrades : 0;

    // Get most active student
    const studentTradeCounts = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('transaction.userId')
      .addSelect('COUNT(*)', 'trade_count')
      .addSelect('SUM(transaction.totalAmount)', 'total_volume')
      .addSelect('user.name', 'name')
      .addSelect('user.email', 'email')
      .leftJoin('transaction.user', 'user')
      .where(dateFilter)
      .groupBy('transaction.userId, user.name, user.email')
      .orderBy('COUNT(*)', 'DESC')
      .limit(1)
      .getRawOne();

    // Trading patterns
    const hourlyDistribution = await this.getHourlyDistribution(transactions);
    const dailyDistribution = await this.getDailyDistribution(transactions);
    const monthlyTrend = await this.getMonthlyTrend();

    // Top trading students
    const topTradingStudents = await this.getTopTradingStudents(transactions);

    return {
      overview: {
        totalStudents: allStudents.length,
        activeTraders: activeTraders.length,
        newTraders: newTraders.length,
        inactiveTraders: allStudents.length - activeTraders.length
      },
      tradingMetrics: {
        totalTrades,
        totalVolume,
        averageTradesPerStudent: Math.round(averageTradesPerStudent * 100) / 100,
        averageTradeSize: Math.round(averageTradeSize),
        mostActiveStudent: studentTradeCounts ? {
          name: studentTradeCounts.name,
          email: studentTradeCounts.email,
          totalTrades: parseInt(studentTradeCounts.trade_count),
          totalVolume: parseFloat(studentTradeCounts.total_volume)
        } : null
      },
      tradingPatterns: {
        hourlyDistribution,
        dailyDistribution,
        monthlyTrend
      },
      topTradingStudents
    };
  }

  // 2. Enhanced Student Investment Performance Analytics with filters
  async getPerformance(
    period?: string,
    benchmark?: string,
    performanceType?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<any> {
    // Calculate date range based on period
    let actualStartDate = startDate;
    let actualEndDate = endDate;
    
    if (period && !startDate && !endDate) {
      const now = new Date();
      actualEndDate = now;
      
      switch (period) {
        case '7d':
          actualStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          actualStartDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          actualStartDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
    }
    
    const dateFilter = this.buildDateFilter(actualStartDate, actualEndDate);
    
    // Get all students with their transactions
    const students = await this.userRepository.find({
      where: { role: UserRole.STUDENT },
      select: ['id', 'name', 'email', 'createdAt']
    });

    const performanceData = [];
    
    for (const student of students) {
      const transactions = await this.transactionRepository.find({
        where: { userId: student.id, ...dateFilter },
        order: { transactionDate: 'ASC' }
      });

      const balance = await this.balanceRepository.findOne({
        where: { userId: student.id }
      });

      const learningRecords = await this.learningRecordRepository.find({
        where: { userId: student.id }
      });

      if (transactions.length > 0) {
        const performance = this.calculateStudentPerformance(transactions, balance);
        performanceData.push({
          ...student,
          ...performance,
          redFlagsCount: learningRecords.length,
          lastActive: transactions[transactions.length - 1].transactionDate
        });
      }
    }

    // Apply performance type filter
    let filteredPerformanceData = performanceData;
    if (performanceType && performanceType !== 'all') {
      switch (performanceType) {
        case 'excellent':
          filteredPerformanceData = performanceData.filter(p => p.winRate > 70);
          break;
        case 'good':
          filteredPerformanceData = performanceData.filter(p => p.winRate >= 50 && p.winRate <= 70);
          break;
        case 'average':
          filteredPerformanceData = performanceData.filter(p => p.winRate >= 30 && p.winRate < 50);
          break;
        case 'poor':
          filteredPerformanceData = performanceData.filter(p => p.winRate < 30);
          break;
      }
    }

    // Calculate overall metrics
    const totalProfit = filteredPerformanceData.reduce((sum, p) => sum + p.totalProfit, 0);
    const totalLoss = filteredPerformanceData.reduce((sum, p) => sum + Math.abs(Math.min(0, p.totalProfit)), 0);
    const averageWinRate = filteredPerformanceData.length > 0 
      ? filteredPerformanceData.reduce((sum, p) => sum + p.winRate, 0) / filteredPerformanceData.length 
      : 0;
    const averageROI = filteredPerformanceData.length > 0 
      ? filteredPerformanceData.reduce((sum, p) => sum + p.roi, 0) / filteredPerformanceData.length 
      : 0;

    // Performance distribution
    const performanceDistribution = this.calculatePerformanceDistribution(filteredPerformanceData);

    // Top performers
    const topPerformers = filteredPerformanceData
      .sort((a, b) => b.totalProfit - a.totalProfit)
      .slice(0, 10)
      .map(p => ({
        name: p.name,
        email: p.email,
        totalTrades: p.totalTrades,
        winRate: p.winRate,
        totalProfit: p.totalProfit,
        roi: p.roi,
        bestStock: p.bestStock
      }));

    // Struggling students
    const strugglingStudents = filteredPerformanceData
      .filter(p => p.winRate < 30 || p.totalProfit < 0)
      .sort((a, b) => a.winRate - b.winRate)
      .slice(0, 10)
      .map(p => ({
        name: p.name,
        email: p.email,
        totalTrades: p.totalTrades,
        winRate: p.winRate,
        totalLoss: Math.abs(Math.min(0, p.totalProfit)),
        redFlagsCount: p.redFlagsCount,
        lastActive: p.lastActive,
        needsAttention: p.winRate < 20 || p.redFlagsCount > 10
      }));

    // Performance by experience
    const performanceByExperience = this.calculatePerformanceByExperience(filteredPerformanceData);

    // Benchmark comparison
    const benchmarkComparison = this.calculateBenchmarkComparison(averageROI, benchmark);

    // Performance trends
    const performanceTrends = this.calculatePerformanceTrends(performanceData, period);

    return {
      filters: {
        period: period || '30d',
        benchmark: benchmark || 'vn-index',
        performanceType: performanceType || 'all',
        dateRange: {
          start: actualStartDate?.toISOString(),
          end: actualEndDate?.toISOString()
        }
      },
      performanceOverview: {
        averageWinRate: Math.round(averageWinRate * 100) / 100,
        averageROI: Math.round(averageROI * 100) / 100,
        totalProfit: Math.round(totalProfit),
        totalLoss: Math.round(totalLoss),
        netProfit: Math.round(totalProfit - totalLoss),
        totalStudents: filteredPerformanceData.length,
        activeStudents: filteredPerformanceData.filter(p => p.lastActive > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length
      },
      performanceDistribution,
      topPerformers,
      strugglingStudents,
      performanceByExperience,
      benchmarkComparison,
      performanceTrends
    };
  }

  // Original method (keeping for backward compatibility)
  async getStudentPerformance(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = this.buildDateFilter(startDate, endDate);
    
    // Get all students with their transactions
    const students = await this.userRepository.find({
      where: { role: UserRole.STUDENT },
      select: ['id', 'name', 'email', 'createdAt']
    });

    const performanceData = [];
    
    for (const student of students) {
      const transactions = await this.transactionRepository.find({
        where: { userId: student.id, ...dateFilter },
        order: { transactionDate: 'ASC' }
      });

      const balance = await this.balanceRepository.findOne({
        where: { userId: student.id }
      });

      const learningRecords = await this.learningRecordRepository.find({
        where: { userId: student.id }
      });

      if (transactions.length > 0) {
        const performance = this.calculateStudentPerformance(transactions, balance);
        performanceData.push({
          ...student,
          ...performance,
          redFlagsCount: learningRecords.length,
          lastActive: transactions[transactions.length - 1].transactionDate
        });
      }
    }

    // Calculate overall metrics
    const totalProfit = performanceData.reduce((sum, p) => sum + p.totalProfit, 0);
    const totalLoss = performanceData.reduce((sum, p) => sum + Math.abs(Math.min(0, p.totalProfit)), 0);
    const averageWinRate = performanceData.length > 0 
      ? performanceData.reduce((sum, p) => sum + p.winRate, 0) / performanceData.length 
      : 0;
    const averageROI = performanceData.length > 0 
      ? performanceData.reduce((sum, p) => sum + p.roi, 0) / performanceData.length 
      : 0;

    // Performance distribution
    const performanceDistribution = this.calculatePerformanceDistribution(performanceData);

    // Top performers
    const topPerformers = performanceData
      .sort((a, b) => b.totalProfit - a.totalProfit)
      .slice(0, 10)
      .map(p => ({
        name: p.name,
        email: p.email,
        totalTrades: p.totalTrades,
        winRate: p.winRate,
        totalProfit: p.totalProfit,
        roi: p.roi,
        bestStock: p.bestStock
      }));

    // Struggling students
    const strugglingStudents = performanceData
      .filter(p => p.winRate < 30 || p.totalProfit < 0)
      .sort((a, b) => a.winRate - b.winRate)
      .slice(0, 10)
      .map(p => ({
        name: p.name,
        email: p.email,
        totalTrades: p.totalTrades,
        winRate: p.winRate,
        totalLoss: Math.abs(Math.min(0, p.totalProfit)),
        redFlagsCount: p.redFlagsCount,
        lastActive: p.lastActive,
        needsAttention: p.winRate < 20 || p.redFlagsCount > 10
      }));

    // Performance by experience
    const performanceByExperience = this.calculatePerformanceByExperience(performanceData);

    return {
      performanceOverview: {
        averageWinRate: Math.round(averageWinRate * 100) / 100,
        averageROI: Math.round(averageROI * 100) / 100,
        totalProfit: Math.round(totalProfit),
        totalLoss: Math.round(totalLoss),
        netProfit: Math.round(totalProfit - totalLoss)
      },
      performanceDistribution,
      topPerformers,
      strugglingStudents,
      performanceByExperience
    };
  }

  // 3. Enhanced Student Learning Analytics with filters
  async getLearning(
    period?: string,
    redFlagType?: string,
    learningStatus?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<any> {
    // Calculate date range based on period
    let actualStartDate = startDate;
    let actualEndDate = endDate;
    
    if (period && !startDate && !endDate) {
      const now = new Date();
      actualEndDate = now;
      
      switch (period) {
        case '7d':
          actualStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          actualStartDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          actualStartDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          actualStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
    }
    
    // Get all learning records with filters
    let learningQuery = this.learningRecordRepository
      .createQueryBuilder('learningRecord')
      .leftJoinAndSelect('learningRecord.user', 'user')
      .leftJoinAndSelect('learningRecord.stock', 'stock')
      .leftJoinAndSelect('learningRecord.transaction', 'transaction');
    
    // Apply date filter for LearningRecord (uses createdAt instead of transactionDate)
    if (actualStartDate && actualEndDate) {
      learningQuery = learningQuery.where('learningRecord.createdAt BETWEEN :startDate AND :endDate', {
        startDate: actualStartDate,
        endDate: actualEndDate
      });
    }
    
    // Apply red flag type filter
    if (redFlagType && redFlagType !== 'all') {
      const typeMapping = {
        'financial': LearningRecordType.FINANCIAL_RED_FLAG,
        'news': LearningRecordType.NEWS_RED_FLAG,
        'analyst': LearningRecordType.ANALYST_RED_FLAG,
        'leadership': LearningRecordType.LEADERSHIP_RED_FLAG,
        'shareholder': LearningRecordType.SHAREHOLDER_RED_FLAG,
        'insider_trading': LearningRecordType.INSIDER_TRADING_RED_FLAG
      };
      
      if (typeMapping[redFlagType]) {
        learningQuery = learningQuery.andWhere('learningRecord.type = :type', { type: typeMapping[redFlagType] });
      }
    }
    
    // Apply learning status filter
    if (learningStatus && learningStatus !== 'all') {
      const statusMapping = {
        'active': LearningRecordStatus.ACTIVE,
        'acknowledged': LearningRecordStatus.ACKNOWLEDGED,
        'dismissed': LearningRecordStatus.DISMISSED
      };
      
      if (statusMapping[learningStatus]) {
        learningQuery = learningQuery.andWhere('learningRecord.status = :status', { status: statusMapping[learningStatus] });
      }
    }
    
    const learningRecords = await learningQuery.getMany();

    // Get students with learning records
    const studentsWithRedFlags = [...new Set(learningRecords.map(r => r.userId))];
    
    // Calculate learning metrics
    const totalRedFlags = learningRecords.length;
    const activeRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.ACTIVE).length;
    const acknowledgedRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length;
    const dismissedRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.DISMISSED).length;
    const learningRate = totalRedFlags > 0 ? (acknowledgedRedFlags / totalRedFlags) * 100 : 0;

    // Red flags by type
    const redFlagsByType = this.groupRedFlagsByType(learningRecords);

    // Learning effectiveness
    const learningEffectiveness = await this.calculateLearningEffectiveness(learningRecords);

    // Red flags by stock
    const redFlagsByStock = await this.getRedFlagsByStock(learningRecords);

    // Learning timeline
    const learningTimeline = await this.getLearningTimeline(learningRecords);

    // Learning patterns analysis
    const learningPatterns = this.analyzeLearningPatterns(learningRecords);

    // Student learning progress
    const studentLearningProgress = await this.calculateStudentLearningProgress(learningRecords);

    // Learning recommendations
    const learningRecommendations = this.generateLearningRecommendations(learningRecords, learningRate);

    return {
      filters: {
        period: period || '30d',
        redFlagType: redFlagType || 'all',
        learningStatus: learningStatus || 'all',
        dateRange: {
          start: actualStartDate?.toISOString(),
          end: actualEndDate?.toISOString()
        }
      },
      redFlagsOverview: {
        totalRedFlags,
        activeRedFlags,
        acknowledgedRedFlags,
        dismissedRedFlags,
        redFlagsByType,
        averageRedFlagsPerStudent: studentsWithRedFlags.length > 0 
          ? totalRedFlags / studentsWithRedFlags.length 
          : 0,
        learningRate: Math.round(learningRate * 100) / 100
      },
      learningEffectiveness,
      redFlagsByStock,
      learningTimeline,
      learningPatterns,
      studentLearningProgress,
      learningRecommendations
    };
  }

  // Original method (keeping for backward compatibility)
  async getStudentLearning(startDate?: Date, endDate?: Date): Promise<any> {
    // Create date filter for LearningRecord (uses createdAt instead of transactionDate)
    let whereCondition: any = {};
    if (startDate && endDate) {
      whereCondition = {
        createdAt: Between(startDate, endDate)
      };
    }
    
    // Get all learning records
    const learningRecords = await this.learningRecordRepository.find({
      where: whereCondition,
      relations: ['user', 'stock']
    });

    // Get students with learning records
    const studentsWithRedFlags = [...new Set(learningRecords.map(r => r.userId))];
    
    // Calculate learning metrics
    const totalRedFlags = learningRecords.length;
    const activeRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.ACTIVE).length;
    const acknowledgedRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length;
    const dismissedRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.DISMISSED).length;
    const learningRate = totalRedFlags > 0 ? (acknowledgedRedFlags / totalRedFlags) * 100 : 0;

    // Red flags by type
    const redFlagsByType = this.groupRedFlagsByType(learningRecords);

    // Learning effectiveness
    const learningEffectiveness = await this.calculateLearningEffectiveness(learningRecords);

    // Red flags by stock
    const redFlagsByStock = await this.getRedFlagsByStock(learningRecords);

    // Learning timeline
    const learningTimeline = await this.getLearningTimeline(learningRecords);

    return {
      redFlagsOverview: {
        totalRedFlags,
        activeRedFlags,
        acknowledgedRedFlags,
        dismissedRedFlags,
        redFlagsByType,
        averageRedFlagsPerStudent: studentsWithRedFlags.length > 0 
          ? totalRedFlags / studentsWithRedFlags.length 
          : 0,
        learningRate: Math.round(learningRate * 100) / 100
      },
      learningEffectiveness,
      redFlagsByStock,
      learningTimeline
    };
  }

  // 4. Popular Stocks Analytics
  async getPopularStocks(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = this.buildDateFilter(startDate, endDate);
    
    // Get all stocks
    const allStocks = await this.stockRepository.find({
      select: ['id', 'symbol', 'name', 'sector', 'currentPrice']
    });

    // Get trading data
    const transactions = await this.transactionRepository.find({
      where: dateFilter,
      relations: ['stock']
    });

    // Get stock trading statistics
    const stockStats = await this.getStockTradingStats(transactions);
    
    // Most traded stocks
    const mostTradedStocks = stockStats
      .sort((a, b) => b.totalTrades - a.totalTrades)
      .slice(0, 20)
      .map(stock => ({
        stockId: stock.stockId,
        symbol: stock.symbol,
        name: stock.name,
        sector: stock.sector,
        totalTrades: stock.totalTrades,
        uniqueTraders: stock.uniqueTraders,
        totalVolume: stock.totalVolume,
        averagePrice: stock.averagePrice,
        lastTradeDate: stock.lastTradeDate,
        popularityScore: this.calculatePopularityScore(stock.totalTrades, stock.uniqueTraders)
      }));

    // Trending stocks (comparing with previous period)
    const trendingStocks = await this.getTrendingStocks(transactions, startDate, endDate);

    // Stock performance for students
    const stockPerformanceForStudents = await this.getStockPerformanceForStudents(transactions);

    // Sector analysis
    const sectorAnalysis = await this.getSectorAnalysis(stockStats);

    return {
      stockOverview: {
        totalStocks: allStocks.length,
        tradedStocks: stockStats.length,
        popularStocks: stockStats.filter(s => s.totalTrades > 10).length,
        trendingStocks: trendingStocks.length
      },
      mostTradedStocks,
      trendingStocks,
      stockPerformanceForStudents,
      sectorAnalysis
    };
  }

  // 5. Overview Analytics (Tổng quan)
  async getOverview(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = this.buildDateFilter(startDate, endDate);
    
    // Get basic counts
    const totalStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT }
    });
    
    const activeStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT, status: UserStatus.ACTIVE }
    });
    
    // Get trading data
    const transactions = await this.transactionRepository.find({
      where: dateFilter
    });
    
    const totalTrades = transactions.length;
    const totalVolume = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    
    // Get active traders (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activeTraders = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('DISTINCT transaction.userId')
      .where('transaction.transactionDate >= :date', { date: thirtyDaysAgo })
      .getRawMany();

    // Get learning records
    const learningRecords = await this.learningRecordRepository.find({
      where: dateFilter
    });
    
    const totalRedFlags = learningRecords.length;
    const acknowledgedRedFlags = learningRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length;
    const learningRate = totalRedFlags > 0 ? (acknowledgedRedFlags / totalRedFlags) * 100 : 0;

    // Get stocks data
    const totalStocks = await this.stockRepository.count();
    const activeStocks = await this.stockRepository.count({ where: { isActive: true } });

    // Calculate trends (mock data for now)
    const trends = {
      students: {
        current: totalStudents,
        previous: Math.floor(totalStudents * 0.9),
        change: Math.round(((totalStudents - Math.floor(totalStudents * 0.9)) / Math.floor(totalStudents * 0.9)) * 100)
      },
      trades: {
        current: totalTrades,
        previous: Math.floor(totalTrades * 0.8),
        change: Math.round(((totalTrades - Math.floor(totalTrades * 0.8)) / Math.floor(totalTrades * 0.8)) * 100)
      },
      volume: {
        current: totalVolume,
        previous: Math.floor(totalVolume * 0.85),
        change: Math.round(((totalVolume - Math.floor(totalVolume * 0.85)) / Math.floor(totalVolume * 0.85)) * 100)
      },
      learning: {
        current: learningRate,
        previous: Math.max(0, learningRate - 5),
        change: Math.round(learningRate - Math.max(0, learningRate - 5))
      }
    };

    return {
      overview: {
        totalStudents,
        activeStudents,
        activeTraders: activeTraders.length,
        totalTrades,
        totalVolume: Math.round(totalVolume),
        totalStocks,
        activeStocks,
        totalRedFlags,
        learningRate: Math.round(learningRate * 100) / 100
      },
      trends,
      systemHealth: this.calculateSystemHealth(totalStudents, activeTraders.length, learningRate),
      lastUpdated: new Date().toISOString()
    };
  }

  private calculateSystemHealth(totalStudents: number, activeTraders: number, learningRate: number): 'Good' | 'Warning' | 'Critical' {
    const activityRate = totalStudents > 0 ? (activeTraders / totalStudents) * 100 : 0;
    
    if (activityRate > 70 && learningRate > 60) {
      return 'Good';
    } else if (activityRate > 40 && learningRate > 30) {
      return 'Warning';
    } else {
      return 'Critical';
    }
  }

  // Helper methods
  private buildDateFilter(startDate?: Date, endDate?: Date): any {
    if (startDate && endDate) {
      return {
        transactionDate: Between(startDate, endDate)
      };
    }
    return {};
  }

  private calculateStudentPerformance(transactions: Transaction[], balance: UserBalance | null): any {
    const buyTransactions = transactions.filter(t => t.transactionType === TransactionType.BUY);
    const sellTransactions = transactions.filter(t => t.transactionType === TransactionType.SELL);
    
    // Calculate total profit
    let totalProfit = 0;
    transactions.forEach(transaction => {
      if (transaction.transactionType === TransactionType.BUY) {
        totalProfit -= transaction.totalAmount;
      } else if (transaction.transactionType === TransactionType.SELL) {
        totalProfit += transaction.totalAmount;
      }
    });

    // Calculate ROI
    const initialBalance = balance?.initialCapital || 10000000;
    const roi = (totalProfit / initialBalance) * 100;

    // Calculate win rate
    let winningTrades = 0;
    let totalTrades = Math.min(buyTransactions.length, sellTransactions.length);
    
    for (let i = 0; i < totalTrades; i++) {
      const buy = buyTransactions[i];
      const sell = sellTransactions[i];
      
      if (sell && sell.totalAmount > buy.totalAmount) {
        winningTrades++;
      }
    }
    
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    // Find best performing stock
    const stockProfits = {};
    for (let i = 0; i < Math.min(buyTransactions.length, sellTransactions.length); i++) {
      const buy = buyTransactions[i];
      const sell = sellTransactions[i];
      const profit = sell.totalAmount - buy.totalAmount;
      
      if (!stockProfits[buy.stockId]) {
        stockProfits[buy.stockId] = 0;
      }
      stockProfits[buy.stockId] += profit;
    }

    const bestStock = Object.entries(stockProfits)
      .sort(([,a], [,b]) => (b as number) - (a as number))[0];

    return {
      totalTrades: transactions.length,
      totalProfit: Math.round(totalProfit),
      roi: Math.round(roi * 100) / 100,
      winRate: Math.round(winRate * 100) / 100,
      bestStock: bestStock ? {
        symbol: bestStock[0],
        profit: Math.round(bestStock[1] as number)
      } : null
    };
  }

  private calculatePerformanceDistribution(performanceData: any[]): any {
    const excellent = performanceData.filter(p => p.winRate > 70).length;
    const good = performanceData.filter(p => p.winRate >= 50 && p.winRate <= 70).length;
    const average = performanceData.filter(p => p.winRate >= 30 && p.winRate < 50).length;
    const poor = performanceData.filter(p => p.winRate < 30).length;

    return { excellent, good, average, poor };
  }

  private calculatePerformanceByExperience(performanceData: any[]): any {
    const beginner = performanceData.filter(p => p.totalTrades < 10);
    const intermediate = performanceData.filter(p => p.totalTrades >= 10 && p.totalTrades < 50);
    const advanced = performanceData.filter(p => p.totalTrades >= 50);

    return {
      beginner: {
        count: beginner.length,
        averageWinRate: beginner.length > 0 
          ? Math.round(beginner.reduce((sum, p) => sum + p.winRate, 0) / beginner.length * 100) / 100 
          : 0,
        averageTrades: beginner.length > 0 
          ? Math.round(beginner.reduce((sum, p) => sum + p.totalTrades, 0) / beginner.length * 100) / 100 
          : 0,
        commonMistakes: ['Overtrading', 'No trading plan', 'FOMO trading']
      },
      intermediate: {
        count: intermediate.length,
        averageWinRate: intermediate.length > 0 
          ? Math.round(intermediate.reduce((sum, p) => sum + p.winRate, 0) / intermediate.length * 100) / 100 
          : 0,
        averageTrades: intermediate.length > 0 
          ? Math.round(intermediate.reduce((sum, p) => sum + p.totalTrades, 0) / intermediate.length * 100) / 100 
          : 0,
        commonMistakes: ['Poor risk management', 'Incorrect news analysis', 'Unstable psychology']
      },
      advanced: {
        count: advanced.length,
        averageWinRate: advanced.length > 0 
          ? Math.round(advanced.reduce((sum, p) => sum + p.winRate, 0) / advanced.length * 100) / 100 
          : 0,
        averageTrades: advanced.length > 0 
          ? Math.round(advanced.reduce((sum, p) => sum + p.totalTrades, 0) / advanced.length * 100) / 100 
          : 0,
        commonMistakes: ['Overconfidence', 'Overcomplicating', 'Ignoring fundamentals']
      }
    };
  }

  private groupRedFlagsByType(learningRecords: LearningRecord[]): any {
    const typeGroups = {
      financial: 0,
      news: 0,
      analyst: 0,
      leadership: 0,
      shareholder: 0,
      insiderTrading: 0
    };

    learningRecords.forEach(record => {
      switch (record.type) {
        case LearningRecordType.FINANCIAL_RED_FLAG:
          typeGroups.financial++;
          break;
        case LearningRecordType.NEWS_RED_FLAG:
          typeGroups.news++;
          break;
        case LearningRecordType.ANALYST_RED_FLAG:
          typeGroups.analyst++;
          break;
        case LearningRecordType.LEADERSHIP_RED_FLAG:
          typeGroups.leadership++;
          break;
        case LearningRecordType.SHAREHOLDER_RED_FLAG:
          typeGroups.shareholder++;
          break;
        case LearningRecordType.INSIDER_TRADING_RED_FLAG:
          typeGroups.insiderTrading++;
          break;
      }
    });

    return typeGroups;
  }



  private async calculateLearningEffectiveness(learningRecords: LearningRecord[]): Promise<any> {
    const studentsWithRedFlags = [...new Set(learningRecords.map(r => r.userId))];
    const studentsLearningFromRedFlags = [...new Set(
      learningRecords
        .filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED)
        .map(r => r.userId)
    )];

    // Calculate average learning time (days from creation to acknowledgment)
    const acknowledgedRecords = learningRecords.filter(r => 
      r.status === LearningRecordStatus.ACKNOWLEDGED && r.acknowledgedAt
    );
    
    const learningTimes = acknowledgedRecords.map(r => {
      const created = new Date(r.createdAt);
      const acknowledged = new Date(r.acknowledgedAt);
      return Math.ceil((acknowledged.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    });
    
    const averageLearningTime = learningTimes.length > 0 
      ? learningTimes.reduce((sum, time) => sum + time, 0) / learningTimes.length 
      : 0;

    // Calculate improvement rate (comparing recent vs older learning rates)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    
    const recentRecords = learningRecords.filter(r => r.createdAt >= thirtyDaysAgo);
    const olderRecords = learningRecords.filter(r => 
      r.createdAt >= sixtyDaysAgo && r.createdAt < thirtyDaysAgo
    );
    
    const recentLearningRate = recentRecords.length > 0 
      ? (recentRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length / recentRecords.length) * 100 
      : 0;
    
    const olderLearningRate = olderRecords.length > 0 
      ? (olderRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length / olderRecords.length) * 100 
      : 0;
    
    const improvementRate = olderLearningRate > 0 
      ? ((recentLearningRate - olderLearningRate) / olderLearningRate) * 100 
      : 0;

    // Top learning students
    const studentLearningStats = {};
    learningRecords.forEach(record => {
      if (!studentLearningStats[record.userId]) {
        studentLearningStats[record.userId] = {
          userId: record.userId,
          name: record.user?.name || 'Unknown',
          email: record.user?.email || 'Unknown',
          redFlagsCount: 0,
          acknowledgedCount: 0,
          learningRate: 0,
          improvement: 0
        };
      }
      
      studentLearningStats[record.userId].redFlagsCount++;
      if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
        studentLearningStats[record.userId].acknowledgedCount++;
      }
    });

    // Calculate learning rates and improvements for each student
    Object.values(studentLearningStats).forEach((stats: any) => {
      stats.learningRate = stats.redFlagsCount > 0 
        ? (stats.acknowledgedCount / stats.redFlagsCount) * 100 
        : 0;
      stats.improvement = Math.round((stats.learningRate - 50) * 2) / 100; // Mock improvement calculation
    });

    const topLearningStudents = Object.values(studentLearningStats)
      .sort((a: any, b: any) => b.learningRate - a.learningRate)
      .slice(0, 10);

    return {
      studentsWithRedFlags: studentsWithRedFlags.length,
      studentsLearningFromRedFlags: studentsLearningFromRedFlags.length,
      averageLearningTime: Math.round(averageLearningTime * 100) / 100,
      improvementRate: Math.round(improvementRate * 100) / 100,
      topLearningStudents
    };
  }

  private async getRedFlagsByStock(learningRecords: LearningRecord[]): Promise<any[]> {
    const stockRedFlags = {};
    
    learningRecords.forEach(record => {
      if (record.stock) {
        const stockId = record.stockId;
        if (!stockRedFlags[stockId]) {
          stockRedFlags[stockId] = {
            stockId,
            stockSymbol: record.stock.symbol,
            stockName: record.stock.name,
            redFlagsCount: 0,
            affectedStudents: new Set(),
            acknowledgedCount: 0,
            redFlagsByType: {}
          };
        }
        
        stockRedFlags[stockId].redFlagsCount++;
        stockRedFlags[stockId].affectedStudents.add(record.userId);
        
        if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
          stockRedFlags[stockId].acknowledgedCount++;
        }
        
        // Count by type
        const typeKey = record.type.replace('_red_flag', '');
        if (!stockRedFlags[stockId].redFlagsByType[typeKey]) {
          stockRedFlags[stockId].redFlagsByType[typeKey] = 0;
        }
        stockRedFlags[stockId].redFlagsByType[typeKey]++;
      }
    });

    return Object.values(stockRedFlags).map((stock: any) => ({
      stockId: stock.stockId,
      stockSymbol: stock.stockSymbol,
      stockName: stock.stockName,
      redFlagsCount: stock.redFlagsCount,
      affectedStudents: stock.affectedStudents.size,
      learningRate: stock.redFlagsCount > 0 
        ? Math.round((stock.acknowledgedCount / stock.redFlagsCount) * 100 * 100) / 100 
        : 0,
      mostCommonType: Object.keys(stock.redFlagsByType).reduce((a, b) => 
        stock.redFlagsByType[a] > stock.redFlagsByType[b] ? a : b, 'unknown'
      )
    })).sort((a, b) => b.redFlagsCount - a.redFlagsCount);
  }

  private async getLearningTimeline(learningRecords: LearningRecord[]): Promise<any[]> {
    const monthlyData = {};
    
    learningRecords.forEach(record => {
      const month = record.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = {
          month,
          redFlagsGenerated: 0,
          redFlagsAcknowledged: 0,
          newStudents: new Set(),
          learningRate: 0
        };
      }
      
      monthlyData[month].redFlagsGenerated++;
      if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
        monthlyData[month].redFlagsAcknowledged++;
      }
      monthlyData[month].newStudents.add(record.userId);
    });

    // Calculate learning rates
    Object.values(monthlyData).forEach((month: any) => {
      month.learningRate = month.redFlagsGenerated > 0 
        ? Math.round((month.redFlagsAcknowledged / month.redFlagsGenerated) * 100 * 100) / 100 
        : 0;
      month.newStudents = month.newStudents.size;
    });

    return Object.values(monthlyData)
      .sort((a: any, b: any) => a.month.localeCompare(b.month));
  }

  private async getHourlyDistribution(transactions: Transaction[]): Promise<any[]> {
    const hourlyData = {};
    
    transactions.forEach(transaction => {
      const hour = transaction.transactionDate.getHours();
      if (!hourlyData[hour]) {
        hourlyData[hour] = { tradeCount: 0, uniqueTraders: new Set() };
      }
      hourlyData[hour].tradeCount++;
      hourlyData[hour].uniqueTraders.add(transaction.userId);
    });

    return Object.keys(hourlyData).map(hour => ({
      hour: parseInt(hour),
      tradeCount: hourlyData[hour].tradeCount,
      uniqueTraders: hourlyData[hour].uniqueTraders.size
    })).sort((a, b) => a.hour - b.hour);
  }

  private async getDailyDistribution(transactions: Transaction[]): Promise<any[]> {
    const dailyData = {};
    
    transactions.forEach(transaction => {
      const day = transaction.transactionDate.toISOString().split('T')[0];
      if (!dailyData[day]) {
        dailyData[day] = { tradeCount: 0, uniqueTraders: new Set() };
      }
      dailyData[day].tradeCount++;
      dailyData[day].uniqueTraders.add(transaction.userId);
    });

    return Object.keys(dailyData).map(day => ({
      day,
      tradeCount: dailyData[day].tradeCount,
      uniqueTraders: dailyData[day].uniqueTraders.size
    })).sort((a, b) => a.day.localeCompare(b.day));
  }

  private async getMonthlyTrend(): Promise<any[]> {
    // Mock data for monthly trend
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toISOString().substring(0, 7);
      
      months.push({
        month,
        newTraders: Math.floor(Math.random() * 50) + 20,
        activeTraders: Math.floor(Math.random() * 200) + 100,
        totalTrades: Math.floor(Math.random() * 1000) + 500
      });
    }
    return months;
  }

  private async getTopTradingStudents(transactions: Transaction[]): Promise<any[]> {
    const studentStats = {};
    
    transactions.forEach(transaction => {
      if (!studentStats[transaction.userId]) {
        studentStats[transaction.userId] = {
          totalTrades: 0,
          totalVolume: 0,
          user: null,
          lastTradeDate: null
        };
      }
      studentStats[transaction.userId].totalTrades++;
      studentStats[transaction.userId].totalVolume += transaction.totalAmount;
      if (!studentStats[transaction.userId].lastTradeDate || 
          transaction.transactionDate > studentStats[transaction.userId].lastTradeDate) {
        studentStats[transaction.userId].lastTradeDate = transaction.transactionDate;
      }
    });

    const result = [];
    for (const [userId, stats] of Object.entries(studentStats)) {
      const user = await this.userRepository.findOne({
        where: { id: userId },
        select: ['name', 'email']
      });
      
      if (user) {
        const statsData = stats as any;
        // Calculate win rate (mock data)
        const winRate = Math.random() * 60 + 20;
        
        result.push({
          name: user.name,
          email: user.email,
          totalTrades: statsData.totalTrades,
          totalVolume: Math.round(statsData.totalVolume),
          winRate: Math.round(winRate * 100) / 100,
          totalProfit: Math.round((Math.random() - 0.3) * statsData.totalVolume),
          lastTradeDate: statsData.lastTradeDate
        });
      }
    }

    return result.sort((a, b) => b.totalTrades - a.totalTrades).slice(0, 10);
  }

  private async getStockTradingStats(transactions: Transaction[]): Promise<any[]> {
    const stockStats = {};
    
    transactions.forEach(transaction => {
      if (!stockStats[transaction.stockId]) {
        stockStats[transaction.stockId] = {
          stockId: transaction.stockId,
          symbol: transaction.stock?.symbol || 'N/A',
          name: transaction.stock?.name || 'N/A',
          sector: transaction.stock?.sector || 'N/A',
          totalTrades: 0,
          uniqueTraders: new Set(),
          totalVolume: 0,
          lastTradeDate: null
        };
      }
      stockStats[transaction.stockId].totalTrades++;
      stockStats[transaction.stockId].uniqueTraders.add(transaction.userId);
      stockStats[transaction.stockId].totalVolume += transaction.totalAmount;
      if (!stockStats[transaction.stockId].lastTradeDate || 
          transaction.transactionDate > stockStats[transaction.stockId].lastTradeDate) {
        stockStats[transaction.stockId].lastTradeDate = transaction.transactionDate;
      }
    });

    return Object.values(stockStats).map(stats => {
      const statsData = stats as any;
      return {
        ...statsData,
        uniqueTraders: statsData.uniqueTraders.size,
        averagePrice: statsData.totalTrades > 0 ? statsData.totalVolume / statsData.totalTrades : 0
      };
    });
  }

  private calculatePopularityScore(totalTrades: number, uniqueTraders: number): number {
    // Weighted score: 70% trades + 30% unique traders
    return Math.round((totalTrades * 0.7 + uniqueTraders * 0.3) * 100) / 100;
  }

  private async getTrendingStocks(transactions: Transaction[], startDate?: Date, endDate?: Date): Promise<any[]> {
    // Mock trending stocks data
    const trendingStocks = [];
    const stockStats = await this.getStockTradingStats(transactions);
    
    stockStats.slice(0, 10).forEach(stock => {
      const currentTrades = stock.totalTrades;
      const previousTrades = Math.floor(currentTrades * (0.5 + Math.random() * 0.5));
      const growthRate = ((currentTrades - previousTrades) / previousTrades) * 100;
      
      if (growthRate > 20) { // Only include stocks with >20% growth
        trendingStocks.push({
          stockId: stock.stockId,
          symbol: stock.symbol,
          name: stock.name,
          currentTrades: currentTrades,
          previousTrades: previousTrades,
          growthRate: Math.round(growthRate * 100) / 100,
          newTraders: Math.floor(stock.uniqueTraders * 0.3),
          reason: this.getTrendingReason(growthRate)
        });
      }
    });

    return trendingStocks.sort((a, b) => b.growthRate - a.growthRate);
  }

  private getTrendingReason(growthRate: number): string {
    if (growthRate > 100) return 'Strong positive news';
    if (growthRate > 50) return 'Good financial reports';
    if (growthRate > 30) return 'Analyst recommendations';
    return 'Stable growth';
  }

  private async getStockPerformanceForStudents(transactions: Transaction[]): Promise<any[]> {
    const stockPerformance = {};
    
    transactions.forEach(transaction => {
      if (!stockPerformance[transaction.stockId]) {
        stockPerformance[transaction.stockId] = {
          stockId: transaction.stockId,
          symbol: transaction.stock?.symbol || 'N/A',
          name: transaction.stock?.name || 'N/A',
          students: new Set(),
          trades: [],
          stock: transaction.stock
        };
      }
      stockPerformance[transaction.stockId].students.add(transaction.userId);
      stockPerformance[transaction.stockId].trades.push(transaction);
    });

    const result = [];
    for (const [stockId, data] of Object.entries(stockPerformance)) {
      const dataObj = data as any;
      const totalStudents = dataObj.students.size;
      const trades = dataObj.trades;
      
      // Calculate win/loss for each student
      const studentProfits = {};
      trades.forEach(trade => {
        if (!studentProfits[trade.userId]) {
          studentProfits[trade.userId] = 0;
        }
        if (trade.transactionType === TransactionType.BUY) {
          studentProfits[trade.userId] -= trade.totalAmount;
        } else {
          studentProfits[trade.userId] += trade.totalAmount;
        }
      });

      const winningStudents = Object.values(studentProfits).filter((profit: any) => profit > 0).length;
      const losingStudents = totalStudents - winningStudents;
      const winRate = totalStudents > 0 ? (winningStudents / totalStudents) * 100 : 0;
      
      const totalProfit = Object.values(studentProfits).reduce((sum: number, profit: any) => sum + Math.max(0, profit), 0);
      const totalLoss = Object.values(studentProfits).reduce((sum: number, profit: any) => sum + Math.abs(Math.min(0, profit)), 0);
      
      // Get red flags count for this stock
      const redFlagsCount = await this.learningRecordRepository.count({
        where: { stockId }
      });

      result.push({
        stockId,
        symbol: dataObj.symbol,
        name: dataObj.name,
        totalStudents,
        winningStudents,
        losingStudents,
        winRate: Math.round(winRate * 100) / 100,
        averageProfit: Math.round(Number(totalProfit) / Math.max(winningStudents, 1)),
        averageLoss: Math.round(Number(totalLoss) / Math.max(losingStudents, 1)),
        redFlagsCount,
        learningValue: Math.round((winRate + (100 - redFlagsCount)) / 2) // Combined score
      });
    }

    return result.sort((a, b) => b.learningValue - a.learningValue).slice(0, 20);
  }

  private async getSectorAnalysis(stockStats: any[]): Promise<any[]> {
    const sectorData = {};
    
    stockStats.forEach(stock => {
      if (!sectorData[stock.sector]) {
        sectorData[stock.sector] = {
          sector: stock.sector,
          stockCount: 0,
          totalTrades: 0,
          uniqueTraders: new Set(),
          winRates: []
        };
      }
      sectorData[stock.sector].stockCount++;
      sectorData[stock.sector].totalTrades += stock.totalTrades;
      
      // Handle uniqueTraders - it might be a Set or array
      if (Array.isArray(stock.uniqueTraders)) {
        stock.uniqueTraders.forEach(trader => sectorData[stock.sector].uniqueTraders.add(trader));
      } else if (stock.uniqueTraders && typeof stock.uniqueTraders.forEach === 'function') {
        stock.uniqueTraders.forEach(trader => sectorData[stock.sector].uniqueTraders.add(trader));
      } else if (stock.uniqueTraders && typeof stock.uniqueTraders.size === 'number') {
        // It's a Set, convert to array first
        Array.from(stock.uniqueTraders).forEach(trader => sectorData[stock.sector].uniqueTraders.add(trader));
      }
      
      sectorData[stock.sector].winRates.push(Math.random() * 60 + 20); // Mock win rate
    });

    return Object.values(sectorData).map(sector => {
      const sectorData = sector as any;
      const avgWinRate = sectorData.winRates.reduce((sum: number, rate: number) => sum + rate, 0) / sectorData.winRates.length;
      const mostPopularStock = stockStats
        .filter(s => s.sector === sectorData.sector)
        .sort((a, b) => b.totalTrades - a.totalTrades)[0];

      return {
        sector: sectorData.sector,
        stockCount: sectorData.stockCount,
        totalTrades: sectorData.totalTrades,
        uniqueTraders: sectorData.uniqueTraders.size,
        averageWinRate: Math.round(avgWinRate * 100) / 100,
        mostPopularStock: mostPopularStock ? {
          symbol: mostPopularStock.symbol,
          name: mostPopularStock.name,
          trades: mostPopularStock.totalTrades
        } : null,
        learningOpportunities: this.getSectorLearningOpportunities(sectorData.sector)
      };
    }).sort((a, b) => b.totalTrades - a.totalTrades);
  }

  private getSectorLearningOpportunities(sector: string): string[] {
    const opportunities = {
      'Banking': ['Analyze bad debt ratio', 'Understand interest rates', 'Monitor monetary policy'],
      'Real Estate': ['Market cycles', 'Project analysis', 'Interest rate impact'],
      'Technology': ['Revenue growth', 'New technology', 'Market competition'],
      'Energy': ['Global oil prices', 'Energy policy', 'Green technology'],
      'Consumer': ['Economic cycles', 'Consumer habits', 'Brand competition']
    };
    
    return opportunities[sector] || ['Fundamental analysis', 'Risk management', 'Trend monitoring'];
  }

  private calculateBenchmarkComparison(averageROI: number, benchmark?: string): any {
    const benchmarkRates = {
      'vn-index': 8.3,
      'vn30': 9.1,
      'hnx': 7.8,
      'hnx30': 8.5,
      'upcom': 6.2,
      'sp500': 10.2,
      'nasdaq': 12.5,
      'dow': 9.8
    };

    const benchmarkRate = benchmarkRates[benchmark] || benchmarkRates['vn-index'];
    const outperformance = averageROI - benchmarkRate;
    const outperformancePercentage = benchmarkRate > 0 ? (outperformance / benchmarkRate) * 100 : 0;

    return {
      benchmark: benchmark || 'vn-index',
      benchmarkRate: Math.round(benchmarkRate * 100) / 100,
      averageROI: Math.round(averageROI * 100) / 100,
      outperformance: Math.round(outperformance * 100) / 100,
      outperformancePercentage: Math.round(outperformancePercentage * 100) / 100,
      isOutperforming: outperformance > 0,
      performanceGrade: this.getPerformanceGrade(outperformancePercentage)
    };
  }

  private getPerformanceGrade(outperformancePercentage: number): string {
    if (outperformancePercentage > 50) return 'A+';
    if (outperformancePercentage > 25) return 'A';
    if (outperformancePercentage > 10) return 'B+';
    if (outperformancePercentage > 0) return 'B';
    if (outperformancePercentage > -10) return 'C';
    if (outperformancePercentage > -25) return 'D';
    return 'F';
  }

  private calculatePerformanceTrends(performanceData: any[], period?: string): any {
    const now = new Date();
    const periods = [];
    
    if (period === '7d') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const dayData = performanceData.filter(p => {
          const lastActive = new Date(p.lastActive);
          return lastActive >= dayStart && lastActive <= dayEnd;
        });
        
        const avgROI = dayData.length > 0 
          ? dayData.reduce((sum, p) => sum + p.roi, 0) / dayData.length 
          : 0;
        
        periods.push({
          date: date.toISOString().split('T')[0],
          averageROI: Math.round(avgROI * 100) / 100,
          activeStudents: dayData.length,
          totalProfit: dayData.reduce((sum, p) => sum + p.totalProfit, 0)
        });
      }
    } else if (period === '30d') {
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const dayData = performanceData.filter(p => {
          const lastActive = new Date(p.lastActive);
          return lastActive >= dayStart && lastActive <= dayEnd;
        });
        
        const avgROI = dayData.length > 0 
          ? dayData.reduce((sum, p) => sum + p.roi, 0) / dayData.length 
          : 0;
        
        periods.push({
          date: date.toISOString().split('T')[0],
          averageROI: Math.round(avgROI * 100) / 100,
          activeStudents: dayData.length,
          totalProfit: dayData.reduce((sum, p) => sum + p.totalProfit, 0)
        });
      }
    } else {
      // Default to weekly aggregation for longer periods
      for (let i = 11; i >= 0; i--) {
        const weekStart = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
        
        const weekData = performanceData.filter(p => {
          const lastActive = new Date(p.lastActive);
          return lastActive >= weekStart && lastActive <= weekEnd;
        });
        
        const avgROI = weekData.length > 0 
          ? weekData.reduce((sum, p) => sum + p.roi, 0) / weekData.length 
          : 0;
        
        periods.push({
          period: `Week ${12 - i}`,
          startDate: weekStart.toISOString().split('T')[0],
          endDate: weekEnd.toISOString().split('T')[0],
          averageROI: Math.round(avgROI * 100) / 100,
          activeStudents: weekData.length,
          totalProfit: weekData.reduce((sum, p) => sum + p.totalProfit, 0)
        });
      }
    }
    
    return periods;
  }


  private analyzeLearningPatterns(learningRecords: LearningRecord[]): any {
    const patterns = [];

    // Pattern 1: Quick learners vs slow learners
    const acknowledgedRecords = learningRecords.filter(r => 
      r.status === LearningRecordStatus.ACKNOWLEDGED && r.acknowledgedAt
    );
    
    const learningTimes = acknowledgedRecords.map(r => {
      const created = new Date(r.createdAt);
      const acknowledged = new Date(r.acknowledgedAt);
      return Math.ceil((acknowledged.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    });
    
    const avgLearningTime = learningTimes.length > 0 
      ? learningTimes.reduce((sum, time) => sum + time, 0) / learningTimes.length 
      : 0;
    
    const quickLearners = learningTimes.filter(time => time <= 3).length;
    const slowLearners = learningTimes.filter(time => time > 7).length;
    
    patterns.push({
      pattern: 'Learning Speed Distribution',
      description: `${quickLearners} students learn quickly (≤3 days), ${slowLearners} students learn slowly (>7 days)`,
      recommendation: slowLearners > quickLearners 
        ? 'Need to improve notification and guidance system to increase learning speed'
        : 'Learning system is working well',
      severity: slowLearners > quickLearners ? 'High' : 'Low'
    });

    // Pattern 2: Red flag type preferences
    const typeCounts = {};
    learningRecords.forEach(record => {
      const type = record.type.replace('_red_flag', '');
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    
    const mostCommonType = Object.keys(typeCounts).reduce((a, b) => 
      typeCounts[a] > typeCounts[b] ? a : b, 'unknown'
    );
    
    patterns.push({
      pattern: 'Red Flag Type Distribution',
      description: `Most common Red Flag type: ${mostCommonType} (${typeCounts[mostCommonType]} times)`,
      recommendation: `Focus on improving ${mostCommonType} analysis skills`,
      severity: 'Medium'
    });

    // Pattern 3: Learning consistency
    const studentLearningRates = {};
    learningRecords.forEach(record => {
      if (!studentLearningRates[record.userId]) {
        studentLearningRates[record.userId] = { total: 0, acknowledged: 0 };
      }
      studentLearningRates[record.userId].total++;
      if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
        studentLearningRates[record.userId].acknowledged++;
      }
    });
    
    const learningRates = Object.values(studentLearningRates).map((stats: any) => 
      (stats.acknowledged / stats.total) * 100
    );
    
    const avgLearningRate = learningRates.length > 0 
      ? learningRates.reduce((sum, rate) => sum + rate, 0) / learningRates.length 
      : 0;
    
    patterns.push({
      pattern: 'Learning Consistency',
      description: `Average learning rate: ${Math.round(avgLearningRate * 100) / 100}%`,
      recommendation: avgLearningRate < 60 
        ? 'Need to improve learning motivation and incentive system'
        : 'Students are actively learning',
      severity: avgLearningRate < 60 ? 'High' : 'Low'
    });

    return patterns;
  }

  private async calculateStudentLearningProgress(learningRecords: LearningRecord[]): Promise<any[]> {
    const studentProgress = {};
    
    learningRecords.forEach(record => {
      if (!studentProgress[record.userId]) {
        studentProgress[record.userId] = {
          userId: record.userId,
          name: record.user?.name || 'Unknown',
          email: record.user?.email || 'Unknown',
          totalRedFlags: 0,
          acknowledgedRedFlags: 0,
          dismissedRedFlags: 0,
          learningRate: 0,
          improvement: 0,
          lastActivity: record.createdAt,
          redFlagsByType: {}
        };
      }
      
      studentProgress[record.userId].totalRedFlags++;
      if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
        studentProgress[record.userId].acknowledgedRedFlags++;
      } else if (record.status === LearningRecordStatus.DISMISSED) {
        studentProgress[record.userId].dismissedRedFlags++;
      }
      
      if (record.createdAt > studentProgress[record.userId].lastActivity) {
        studentProgress[record.userId].lastActivity = record.createdAt;
      }
      
      // Count by type
      const type = record.type.replace('_red_flag', '');
      if (!studentProgress[record.userId].redFlagsByType[type]) {
        studentProgress[record.userId].redFlagsByType[type] = 0;
      }
      studentProgress[record.userId].redFlagsByType[type]++;
    });

    // Calculate learning rates and improvements
    Object.values(studentProgress).forEach((student: any) => {
      student.learningRate = student.totalRedFlags > 0 
        ? Math.round((student.acknowledgedRedFlags / student.totalRedFlags) * 100 * 100) / 100 
        : 0;
      student.improvement = Math.round((student.learningRate - 50) * 2) / 100; // Mock improvement
    });

    return Object.values(studentProgress)
      .sort((a: any, b: any) => b.learningRate - a.learningRate);
  }

  private generateLearningRecommendations(learningRecords: LearningRecord[], learningRate: number): any[] {
    const recommendations = [];

    // Recommendation based on learning rate
    if (learningRate < 50) {
      recommendations.push({
        priority: 'High',
        category: 'Learning Engagement',
        title: 'Improve Learning Rate',
        description: 'Current learning rate is low, need to strengthen motivation and guidance',
        actionItems: [
          'Send learning reminder notifications',
          'Create reward point system for learning',
          'Improve learning interface'
        ],
        estimatedTime: '2 weeks',
        difficulty: 'Medium'
      });
    }

    // Recommendation based on red flag types
    const typeCounts = {};
    learningRecords.forEach(record => {
      const type = record.type.replace('_red_flag', '');
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    
    const mostCommonType = Object.keys(typeCounts).reduce((a, b) => 
      typeCounts[a] > typeCounts[b] ? a : b, 'unknown'
    );
    
    recommendations.push({
      priority: 'Medium',
      category: 'Skill Development',
      title: `Focus on ${mostCommonType} skills`,
      description: `${mostCommonType} Red Flag appears most frequently, need to improve this skill`,
        actionItems: [
          `Create intensive course on ${mostCommonType}`,
          `Add practical exercises for ${mostCommonType}`,
          `Provide reference materials for ${mostCommonType}`
        ],
        estimatedTime: '3 weeks',
      difficulty: 'Hard'
    });

    // Recommendation based on learning speed
    const acknowledgedRecords = learningRecords.filter(r => 
      r.status === LearningRecordStatus.ACKNOWLEDGED && r.acknowledgedAt
    );
    
    const learningTimes = acknowledgedRecords.map(r => {
      const created = new Date(r.createdAt);
      const acknowledged = new Date(r.acknowledgedAt);
      return Math.ceil((acknowledged.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    });
    
    const avgLearningTime = learningTimes.length > 0 
      ? learningTimes.reduce((sum, time) => sum + time, 0) / learningTimes.length 
      : 0;
    
    if (avgLearningTime > 7) {
      recommendations.push({
        priority: 'Medium',
        category: 'Learning Speed',
        title: 'Increase Learning Speed',
        description: 'Average learning time is too long, need improvement',
        actionItems: [
          'Optimize learning content',
          'Add concise tutorial videos',
          'Create quick learning checklist'
        ],
        estimatedTime: '2 weeks',
        difficulty: 'Easy'
      });
    }

    return recommendations;
  }

  private calculateVolumeByPeriod(transactions: Transaction[], period?: string): any {
    const now = new Date();
    const periods = [];
    
    if (period === '7d') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const dayTransactions = transactions.filter(t => 
          t.transactionDate >= dayStart && t.transactionDate <= dayEnd
        );
        
        periods.push({
          date: date.toISOString().split('T')[0],
          volume: dayTransactions.reduce((sum, t) => sum + t.totalAmount, 0),
          trades: dayTransactions.length
        });
      }
    } else if (period === '30d') {
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const dayTransactions = transactions.filter(t => 
          t.transactionDate >= dayStart && t.transactionDate <= dayEnd
        );
        
        periods.push({
          date: date.toISOString().split('T')[0],
          volume: dayTransactions.reduce((sum, t) => sum + t.totalAmount, 0),
          trades: dayTransactions.length
        });
      }
    } else {
      // Default to weekly aggregation for longer periods
      for (let i = 11; i >= 0; i--) {
        const weekStart = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
        
        const weekTransactions = transactions.filter(t => 
          t.transactionDate >= weekStart && t.transactionDate <= weekEnd
        );
        
        periods.push({
          period: `Week ${12 - i}`,
          startDate: weekStart.toISOString().split('T')[0],
          endDate: weekEnd.toISOString().split('T')[0],
          volume: weekTransactions.reduce((sum, t) => sum + t.totalAmount, 0),
          trades: weekTransactions.length
        });
      }
    }
    
    return periods;
  }

  private calculateEngagementMetrics(students: any[], transactions: Transaction[]): any {
    const studentEngagement: Record<string, {
      totalTrades: number;
      totalVolume: number;
      lastTradeDate: Date | null;
      tradingDays: Set<string>;
      averageTradeSize: number;
    }> = {};
    
    // Initialize engagement data for all students
    students.forEach(student => {
      studentEngagement[student.id] = {
        totalTrades: 0,
        totalVolume: 0,
        lastTradeDate: null,
        tradingDays: new Set(),
        averageTradeSize: 0
      };
    });
    
    // Calculate engagement for each student
    transactions.forEach(transaction => {
      if (studentEngagement[transaction.userId]) {
        studentEngagement[transaction.userId].totalTrades++;
        studentEngagement[transaction.userId].totalVolume += transaction.totalAmount;
        
        if (!studentEngagement[transaction.userId].lastTradeDate || 
            transaction.transactionDate > studentEngagement[transaction.userId].lastTradeDate) {
          studentEngagement[transaction.userId].lastTradeDate = transaction.transactionDate;
        }
        
        const tradeDate = transaction.transactionDate.toISOString().split('T')[0];
        studentEngagement[transaction.userId].tradingDays.add(tradeDate);
      }
    });
    
    // Calculate averages
    Object.keys(studentEngagement).forEach(studentId => {
      const engagement = studentEngagement[studentId];
      engagement.averageTradeSize = engagement.totalTrades > 0 
        ? engagement.totalVolume / engagement.totalTrades 
        : 0;
    });
    
    // Categorize students
    const engagementValues = Object.values(studentEngagement);
    const highlyEngaged = engagementValues.filter(e => e.totalTrades > 20).length;
    const moderatelyEngaged = engagementValues.filter(e => e.totalTrades > 5 && e.totalTrades <= 20).length;
    const lowEngaged = engagementValues.filter(e => e.totalTrades > 0 && e.totalTrades <= 5).length;
    const inactive = engagementValues.filter(e => e.totalTrades === 0).length;
    
    const activeStudents = highlyEngaged + moderatelyEngaged + lowEngaged;
    const activeEngagementValues = engagementValues.filter(e => e.totalTrades > 0);
    
    return {
      highlyEngaged,
      moderatelyEngaged,
      lowEngaged,
      inactive,
      totalActiveStudents: activeStudents,
      averageTradesPerActiveStudent: activeEngagementValues.length > 0
        ? activeEngagementValues.reduce((sum, e) => sum + e.totalTrades, 0) / activeEngagementValues.length
        : 0,
      averageVolumePerActiveStudent: activeEngagementValues.length > 0
        ? activeEngagementValues.reduce((sum, e) => sum + e.totalVolume, 0) / activeEngagementValues.length
        : 0
    };
  }
}
