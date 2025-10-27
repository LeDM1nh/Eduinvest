import { IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

export class GetAnalystRatingDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['buy', 'hold', 'sell', 'strong_buy', 'strong_sell'])
  rating?: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';

  @IsOptional()
  @IsBoolean()
  isRedFlag?: boolean;

  @IsOptional()
  @IsString()
  analystName?: string;

  @IsOptional()
  @IsString()
  firmName?: string;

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
