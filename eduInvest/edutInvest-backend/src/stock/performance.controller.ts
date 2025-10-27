import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { PerformanceService } from './performance.service';
import { GetPortfolioPerformanceDto } from './dto/portfolio-performance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/portfolio')
@UseGuards(JwtAuthGuard)
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get('performance')
  async getPortfolioPerformance(@Request() req, @Query() query: GetPortfolioPerformanceDto) {
    const userId = req.user.id;
    return this.performanceService.getPortfolioPerformance(userId, query);
  }

  @Get('risk-analysis')
  async getRiskAnalysis(@Request() req) {
    const userId = req.user.id;
    return this.performanceService.getRiskAnalysis(userId);
  }
}
