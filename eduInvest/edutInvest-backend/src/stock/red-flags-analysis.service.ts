import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningRecord, LearningRecordStatus } from './entities/learning-record.entity';

@Injectable()
export class RedFlagsAnalysisService {
  constructor(
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
  ) {}

  async analyzeRedFlags(userId: string): Promise<any> {
    // Get all learning records for the user
    const learningRecords = await this.learningRecordRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      relations: ['stock', 'transaction']
    });

    // Calculate summary statistics
    const summary = this.calculateSummary(learningRecords);
    
    // Group red flags by type
    const redFlagsByType = this.groupRedFlagsByType(learningRecords);
    
    // Generate learning timeline
    const learningTimeline = this.generateLearningTimeline(learningRecords);
    
    // Calculate improvement trend
    const improvementTrend = this.calculateImprovementTrend(learningRecords);
    
    // Get top lessons
    const topLessons = this.getTopLessons(learningRecords);

    return {
      summary,
      redFlagsByType,
      learningTimeline,
      improvementTrend,
      topLessons
    };
  }

  private calculateSummary(learningRecords: LearningRecord[]): any {
    const totalRedFlags = learningRecords.length;
    const acknowledged = learningRecords.filter(r => r.status === LearningRecordStatus.ACKNOWLEDGED).length;
    const dismissed = learningRecords.filter(r => r.status === LearningRecordStatus.DISMISSED).length;
    const learningRate = totalRedFlags > 0 ? (acknowledged / totalRedFlags) * 100 : 0;

    return {
      totalRedFlags,
      acknowledged,
      dismissed,
      learningRate
    };
  }

  private groupRedFlagsByType(learningRecords: LearningRecord[]): any {
    const typeGroups = {
      financial: { count: 0, percentage: 0 },
      news: { count: 0, percentage: 0 },
      analyst: { count: 0, percentage: 0 },
      leadership: { count: 0, percentage: 0 },
      shareholder: { count: 0, percentage: 0 },
      insiderTrading: { count: 0, percentage: 0 }
    };

    learningRecords.forEach(record => {
      switch (record.type) {
        case 'financial_red_flag':
          typeGroups.financial.count++;
          break;
        case 'news_red_flag':
          typeGroups.news.count++;
          break;
        case 'analyst_red_flag':
          typeGroups.analyst.count++;
          break;
        case 'leadership_red_flag':
          typeGroups.leadership.count++;
          break;
        case 'shareholder_red_flag':
          typeGroups.shareholder.count++;
          break;
        case 'insider_trading_red_flag':
          typeGroups.insiderTrading.count++;
          break;
      }
    });

    // Calculate percentages
    const total = learningRecords.length;
    Object.keys(typeGroups).forEach(key => {
      typeGroups[key].percentage = total > 0 ? (typeGroups[key].count / total) * 100 : 0;
    });

    return typeGroups;
  }

  private generateLearningTimeline(learningRecords: LearningRecord[]): any[] {
    return learningRecords.map(record => ({
      date: record.createdAt.toISOString().split('T')[0],
      redFlagType: this.mapTypeToDisplayName(record.type),
      title: record.title,
      status: record.status,
      impact: this.calculateImpact(record)
    }));
  }

  private mapTypeToDisplayName(type: string): string {
    const typeMap = {
      'financial_red_flag': 'Tài chính',
      'news_red_flag': 'Tin tức',
      'analyst_red_flag': 'Phân tích',
      'leadership_red_flag': 'Lãnh đạo',
      'shareholder_red_flag': 'Cổ đông',
      'insider_trading_red_flag': 'Giao dịch nội bộ'
    };
    return typeMap[type] || 'Khác';
  }

  private calculateImpact(record: LearningRecord): 'High' | 'Medium' | 'Low' {
    if (record.totalInvestment > 5000000) return 'High';
    if (record.totalInvestment > 1000000) return 'Medium';
    return 'Low';
  }

  private calculateImprovementTrend(learningRecords: LearningRecord[]): any[] {
    const monthlyData = {};
    
    learningRecords.forEach(record => {
      const month = record.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = {
          redFlagsCount: 0,
          learningRate: 0,
          acknowledged: 0
        };
      }
      monthlyData[month].redFlagsCount++;
      if (record.status === LearningRecordStatus.ACKNOWLEDGED) {
        monthlyData[month].acknowledged++;
      }
    });

    return Object.keys(monthlyData).map(month => ({
      period: month,
      redFlagsCount: monthlyData[month].redFlagsCount,
      learningRate: monthlyData[month].redFlagsCount > 0 
        ? (monthlyData[month].acknowledged / monthlyData[month].redFlagsCount) * 100 
        : 0
    })).sort((a, b) => a.period.localeCompare(b.period));
  }

  private getTopLessons(learningRecords: LearningRecord[]): any[] {
    // Sort by total investment (impact) and return top 10
    return learningRecords
      .sort((a, b) => (b.totalInvestment || 0) - (a.totalInvestment || 0))
      .slice(0, 10)
      .map(record => ({
        title: record.title,
        description: record.description,
        category: this.mapTypeToDisplayName(record.type),
        date: record.createdAt.toISOString().split('T')[0],
        acknowledged: record.status === LearningRecordStatus.ACKNOWLEDGED
      }));
  }
}
