import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { RedFlagsAnalysisService } from './red-flags-analysis.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class RedFlagsAnalysisController {
  constructor(
    private readonly redFlagsAnalysisService: RedFlagsAnalysisService,
  ) {}

  @Get('red-flags')
  async getRedFlagsAnalysis(@Request() req) {
    const userId = req.user.id;
    return await this.redFlagsAnalysisService.analyzeRedFlags(userId);
  }
}
