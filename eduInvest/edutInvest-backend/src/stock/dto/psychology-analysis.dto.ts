import { IsOptional, IsString, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class PsychologyAnalysisDto {
  @IsOptional()
  @IsString()
  period?: string = '6m'; // 1m, 3m, 6m, 1y, all

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  @IsOptional()
  @IsEnum(['overview', 'detailed', 'patterns', 'journey'])
  analysisType?: string = 'overview';
}

export interface PsychologyAnalysisResponse {
  emotionalTradingScore: number;
  fearGreedIndex: number;
  stressLevel: number;
  confidenceLevel: number;
  patienceScore: number;
  fomoScore: number;
  panicSellingFrequency: number;
  recoveryTime: number;
  riskAppetiteChanges: {
    current: string;
    previous: string;
    trend: string;
  };
  behavioralPatterns: {
    pattern: string;
    description: string;
    recommendation: string;
  }[];
  psychologicalProfile: {
    type: string;
    strengths: string[];
    weaknesses: string[];
    traits: string[];
  };
  emotionalJourney: {
    date: string;
    emotion: string;
    trigger: string;
    impact: string;
  }[];
  insights: {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
  };
  scores: {
    overall: number;
    breakdown: {
      emotional: number;
      behavioral: number;
      risk: number;
      decision: number;
    };
  };
}

export interface PsychologySummaryResponse {
  overallScore: number;
  investorType: string;
  keyInsights: string[];
  topRecommendations: string[];
}

export interface PsychologyPatternsResponse {
  patterns: {
    pattern: string;
    description: string;
    recommendation: string;
  }[];
  emotionalJourney: {
    date: string;
    emotion: string;
    trigger: string;
    impact: string;
  }[];
  riskAppetiteTrend: {
    current: string;
    previous: string;
    trend: string;
  };
}
