import { IsString, IsOptional, IsEnum, IsNumber, IsDateString, IsBoolean, Min } from 'class-validator';

export class CreateAnalystRatingDto {
  @IsString()
  analystName: string;

  @IsOptional()
  @IsString()
  firmName?: string;

  @IsEnum(['buy', 'hold', 'sell', 'strong_buy', 'strong_sell'])
  rating: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';

  @IsOptional()
  @IsNumber()
  @Min(0)
  targetPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentPrice?: number;

  @IsOptional()
  @IsString()
  recommendation?: string;

  @IsOptional()
  @IsString()
  analysis?: string;

  @IsOptional()
  @IsString()
  reportUrl?: string;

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
