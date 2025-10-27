import { IsOptional, IsString, IsBoolean, IsEnum, IsNumber, Min, Max } from 'class-validator';

export class GetStockCompanyHistoryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['milestone', 'achievement', 'expansion', 'crisis', 'merger', 'acquisition', 'ipo', 'partnership', 'award', 'scandal'])
  eventType?: 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(2030)
  startYear?: number;

  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(2030)
  endYear?: number;

  @IsOptional()
  @IsString()
  page?: string = '1';

  @IsOptional()
  @IsString()
  limit?: string = '10';
}
