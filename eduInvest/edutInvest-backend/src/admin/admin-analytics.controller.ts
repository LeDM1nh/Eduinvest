import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ParseOptionalDatePipe } from '../common/pipes/parse-optional-date.pipe';
import { AdminAnalyticsService } from './admin-analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/admin/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminAnalyticsController {
  constructor(
    private readonly adminAnalyticsService: AdminAnalyticsService,
  ) {}

  @Get('student-trading-activity')
  async getStudentTradingActivity(
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getStudentTradingActivity(startDate, endDate);
  }

  @Get('student-performance')
  async getStudentPerformance(
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getStudentPerformance(startDate, endDate);
  }

  @Get('student-learning')
  async getStudentLearning(
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getStudentLearning(startDate, endDate);
  }

  @Get('popular-stocks')
  async getPopularStocks(
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getPopularStocks(startDate, endDate);
  }

  @Get('overview')
  async getOverview(
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getOverview(startDate, endDate);
  }

  @Get('trading-activity')
  async getTradingActivity(
    @Query('period') period?: string,
    @Query('studentType') studentType?: string,
    @Query('tradeType') tradeType?: string,
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getTradingActivity(period, studentType, tradeType, startDate, endDate);
  }

  @Get('performance')
  async getPerformance(
    @Query('period') period?: string,
    @Query('benchmark') benchmark?: string,
    @Query('performanceType') performanceType?: string,
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getPerformance(period, benchmark, performanceType, startDate, endDate);
  }

  @Get('learning')
  async getLearning(
    @Query('period') period?: string,
    @Query('redFlagType') redFlagType?: string,
    @Query('learningStatus') learningStatus?: string,
    @Query('startDate', new ParseOptionalDatePipe()) startDate?: Date,
    @Query('endDate', new ParseOptionalDatePipe()) endDate?: Date,
  ) {
    return await this.adminAnalyticsService.getLearning(period, redFlagType, learningStatus, startDate, endDate);
  }
}
