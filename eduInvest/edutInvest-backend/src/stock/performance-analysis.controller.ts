import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { PerformanceAnalysisService } from './performance-analysis.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PerformanceAnalysisParams } from './dto/performance-chart.dto';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class PerformanceAnalysisController {
  constructor(
    private readonly performanceAnalysisService: PerformanceAnalysisService,
  ) {}

  @Get('performance')
  async getPerformanceAnalysis(
    @Request() req,
    @Query('period') period?: string,
    @Query('benchmark') benchmark?: string,
    @Query('includeChartData') includeChartData?: boolean,
    @Query('chartPeriod') chartPeriod?: string,
    @Query('granularity') granularity?: string
  ) {
    const userId = req.user.id;
    const params: PerformanceAnalysisParams = {
      period,
      benchmark,
      includeChartData: includeChartData === true,
      chartPeriod,
      granularity
    };
    return await this.performanceAnalysisService.analyzePerformance(userId, params);
  }
}
