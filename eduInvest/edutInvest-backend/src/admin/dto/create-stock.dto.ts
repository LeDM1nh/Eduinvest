import { IsString, IsNumber, IsOptional, IsBoolean, Min, Max, MinLength } from 'class-validator';

export class CreateStockDto {
  @IsString()
  @MinLength(1)
  symbol: string;

  @IsString()
  @MinLength(1)
  name: string;

  @IsNumber()
  @Min(0)
  currentPrice: number;

  @IsNumber()
  changePercent: number;

  @IsNumber()
  changeAmount: number;

  @IsString()
  volume: string;

  @IsNumber()
  @Min(0)
  marketCap: number;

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

  @IsString()
  sector: string;

  @IsString()
  industry: string;

  @IsString()
  exchange: string;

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
  isActive?: boolean = true;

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
