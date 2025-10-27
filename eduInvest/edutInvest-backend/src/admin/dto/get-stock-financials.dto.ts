import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

export class GetStockFinancialsDto {
  @IsOptional()
  @IsString()
  period?: string;

  @IsOptional()
  @IsEnum(['quarterly', 'yearly'])
  periodType?: 'quarterly' | 'yearly';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

  @IsOptional()
  @IsString()
  page?: string = '1';

  @IsOptional()
  @IsString()
  limit?: string = '10';
}
