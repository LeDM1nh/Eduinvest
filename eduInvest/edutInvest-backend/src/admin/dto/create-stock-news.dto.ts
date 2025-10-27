import { IsString, IsOptional, IsEnum, IsNumber, IsDateString, IsBoolean, Min, Max } from 'class-validator';

export class CreateStockNewsDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsEnum(['positive', 'negative', 'neutral'])
  sentiment: 'positive' | 'negative' | 'neutral';

  @IsOptional()
  @IsNumber()
  @Min(-1)
  @Max(1)
  sentimentScore?: number;

  @IsDateString()
  publishedAt: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
