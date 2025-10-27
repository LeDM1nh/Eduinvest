import { IsString, IsOptional, IsEnum, IsNumber, IsDateString, IsBoolean, Min } from 'class-validator';

export class CreateStockInsiderTradingDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  position?: string;

  @IsEnum(['buy', 'sell'])
  action: 'buy' | 'sell';

  @IsOptional()
  @IsNumber()
  @Min(0)
  shares?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsDateString()
  tradingDate?: string;

  @IsBoolean()
  isRedFlag: boolean;

  @IsOptional()
  @IsString()
  redFlagReason?: string;
}
