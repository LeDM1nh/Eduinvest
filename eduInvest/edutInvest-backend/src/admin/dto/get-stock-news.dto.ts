import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

export class GetStockNewsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['positive', 'negative', 'neutral'])
  sentiment?: 'positive' | 'negative' | 'neutral';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @IsString()
  page?: string = '1';

  @IsOptional()
  @IsString()
  limit?: string = '10';
}
