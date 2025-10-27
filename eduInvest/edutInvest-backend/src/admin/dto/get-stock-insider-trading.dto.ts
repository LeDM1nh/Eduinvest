import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

export class GetStockInsiderTradingDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['buy', 'sell'])
  action?: 'buy' | 'sell';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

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
