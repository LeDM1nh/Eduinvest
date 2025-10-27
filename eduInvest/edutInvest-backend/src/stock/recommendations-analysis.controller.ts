import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { RecommendationsAnalysisService } from './recommendations-analysis.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class RecommendationsAnalysisController {
  constructor(
    private readonly recommendationsAnalysisService: RecommendationsAnalysisService,
  ) {}

  @Get('recommendations')
  async getRecommendationsAnalysis(@Request() req) {
    const userId = req.user.id;
    return await this.recommendationsAnalysisService.analyzeRecommendations(userId);
  }
}
