import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { PsychologyAnalysisService } from './psychology-analysis.service';
import { PsychologyAnalysisDto, PsychologyAnalysisResponse, PsychologySummaryResponse, PsychologyPatternsResponse } from './dto/psychology-analysis.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/analysis')
@UseGuards(JwtAuthGuard)
export class PsychologyAnalysisController {
  constructor(
    private readonly psychologyAnalysisService: PsychologyAnalysisService,
  ) {}

  @Get('psychology')
  async getPsychologyAnalysis(
    @Request() req,
    @Query() query: PsychologyAnalysisDto,
  ): Promise<PsychologyAnalysisResponse> {
    const userId = req.user.id;
    const result = await this.psychologyAnalysisService.analyzePsychology(userId);
    return result as PsychologyAnalysisResponse;
  }

  @Get('psychology/summary')
  async getPsychologySummary(@Request() req): Promise<PsychologySummaryResponse> {
    const userId = req.user.id;
    const analysis = await this.psychologyAnalysisService.analyzePsychology(userId);
    
    return {
      overallScore: Math.round((analysis.confidenceLevel + analysis.patienceScore + (100 - analysis.emotionalTradingScore)) / 3),
      investorType: analysis.psychologicalProfile.type,
      keyInsights: [
        `Mức độ giao dịch cảm xúc: ${analysis.emotionalTradingScore > 70 ? 'Cao' : analysis.emotionalTradingScore > 40 ? 'Trung bình' : 'Thấp'}`,
        `Chỉ số Fear & Greed: ${analysis.fearGreedIndex > 70 ? 'Tham lam' : analysis.fearGreedIndex < 30 ? 'Sợ hãi' : 'Cân bằng'}`,
        `Mức độ kiên nhẫn: ${analysis.patienceScore > 70 ? 'Cao' : analysis.patienceScore > 40 ? 'Trung bình' : 'Thấp'}`,
        `Tần suất bán hoảng loạn: ${analysis.panicSellingFrequency > 30 ? 'Cao' : analysis.panicSellingFrequency > 10 ? 'Trung bình' : 'Thấp'}`
      ],
      topRecommendations: analysis.behavioralPatterns.slice(0, 3).map(p => p.recommendation)
    };
  }

  @Get('psychology/patterns')
  async getBehavioralPatterns(@Request() req): Promise<PsychologyPatternsResponse> {
    const userId = req.user.id;
    const analysis = await this.psychologyAnalysisService.analyzePsychology(userId);
    
    return {
      patterns: analysis.behavioralPatterns,
      emotionalJourney: analysis.emotionalJourney,
      riskAppetiteTrend: analysis.riskAppetiteChanges
    };
  }
}
