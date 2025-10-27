import { IsString, IsOptional, IsEnum, IsNumber, IsBoolean, Min } from 'class-validator';

export class CreateStockFinancialsDto {
  @IsString()
  period: string; // Q4 2023, 2023, etc.

  @IsEnum(['quarterly', 'yearly'])
  periodType: 'quarterly' | 'yearly';

  @IsOptional()
  @IsNumber()
  @Min(0)
  revenue?: number;

  @IsOptional()
  @IsNumber()
  profit?: number;

  @IsOptional()
  @IsNumber()
  eps?: number;

  @IsOptional()
  @IsNumber()
  growthPercent?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentAssets?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  longTermAssets?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalAssets?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shortTermDebt?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  longTermDebt?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  equity?: number;

  @IsOptional()
  @IsNumber()
  operatingCashFlow?: number;

  @IsOptional()
  @IsNumber()
  investingCashFlow?: number;

  @IsOptional()
  @IsNumber()
  financingCashFlow?: number;

  @IsOptional()
  @IsNumber()
  netCashChange?: number;

  @IsOptional()
  @IsNumber()
  roe?: number;

  @IsOptional()
  @IsNumber()
  roa?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  debtEquityRatio?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentRatio?: number;

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
