import { IsString, IsOptional } from 'class-validator';

export class GetRealTimePricesDto {
  @IsString()
  symbols: string; // Comma-separated: "VIC,VCB,VHM"
}

export interface RealTimePricesResponse {
  data: {
    symbol: string;
    price: number;
    change_percent: number;
    change_amount: number;
    volume: string;
    last_updated: string;
  }[];
}

export interface StockPriceUpdate {
  symbol: string;
  price: number;
  change_percent: number;
  change_amount: number;
  volume: string;
  timestamp: string;
}
