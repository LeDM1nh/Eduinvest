import { IsOptional, IsString, IsNumber, IsBoolean, Min, Max } from 'class-validator';

export class UpdateStockDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentPrice?: number;

  @IsOptional()
  @IsNumber()
  changePercent?: number;

  @IsOptional()
  @IsNumber()
  changeAmount?: number;

  @IsOptional()
  @IsString()
  volume?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  marketCap?: number;

  @IsOptional()
  @IsNumber()
  peRatio?: number;

  @IsOptional()
  @IsNumber()
  pbRatio?: number;

  @IsOptional()
  @IsNumber()
  eps?: number;

  @IsOptional()
  @IsNumber()
  roe?: number;

  @IsOptional()
  @IsNumber()
  beta?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  dividend?: number;

  @IsOptional()
  @IsNumber()
  dividendYield?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sharesOutstanding?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  floatShares?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  insiderOwnership?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  institutionalOwnership?: number;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsString()
  exchange?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  high52w?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  low52w?: number;

  @IsOptional()
  @IsString()
  avgVolume?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // Case Study Management Fields
  @IsOptional()
  @IsNumber()
  @Min(-100)
  @Max(100)
  annualPriceChangePercent?: number;

  @IsOptional()
  @IsString()
  adminReasoning?: string;
}
