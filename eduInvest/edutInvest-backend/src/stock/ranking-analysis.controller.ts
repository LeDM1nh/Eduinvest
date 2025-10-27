import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { RankingAnalysisService } from './ranking-analysis.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class RankingAnalysisController {
  constructor(
    private readonly rankingAnalysisService: RankingAnalysisService,
  ) {}

  @Get('ranking')
  async getRankingAnalysis(@Request() req) {
    const userId = req.user.id;
    return await this.rankingAnalysisService.analyzeRanking(userId);
  }
}
