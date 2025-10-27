import { IsString, IsNumber, IsEnum, Min, IsOptional } from 'class-validator';

export enum OrderType {
  MARKET = 'market',
  LIMIT = 'limit',
}

export class SellStockDto {
  @IsString()
  stockId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsEnum(OrderType)
  orderType: OrderType;
}
