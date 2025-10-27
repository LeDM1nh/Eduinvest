import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { SkillsAnalysisService } from './skills-analysis.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class SkillsAnalysisController {
  constructor(
    private readonly skillsAnalysisService: SkillsAnalysisService,
  ) {}

  @Get('skills')
  async getSkillsAnalysis(@Request() req) {
    const userId = req.user.id;
    return await this.skillsAnalysisService.analyzeSkills(userId);
  }
}
