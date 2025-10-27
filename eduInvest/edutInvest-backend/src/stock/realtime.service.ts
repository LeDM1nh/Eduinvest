import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Stock } from './entities/stock.entity';

@Injectable()
export class RealtimeService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getRealTimePrices(symbols: string) {
    const symbolArray = symbols.split(',').map(s => s.trim().toUpperCase());
    
    const stocks = await this.stockRepository.find({
      where: { 
        symbol: In(symbolArray),
        isActive: true 
      },
    });

    const data = stocks.map(stock => ({
      symbol: stock.symbol,
      price: parseFloat(stock.currentPrice.toString()),
      change_percent: parseFloat(stock.changePercent.toString()),
      change_amount: parseFloat(stock.changeAmount.toString()),
      volume: stock.volume,
      last_updated: stock.updatedAt.toISOString(),
    }));

    return { data };
  }

  // Simulate real-time price updates (in production, this would connect to real market data)
  generatePriceUpdate(stock: Stock) {
    const currentPrice = parseFloat(stock.currentPrice.toString());
    const change = (Math.random() - 0.5) * 0.02; // ±1% random change
    const newPrice = currentPrice * (1 + change);
    const changeAmount = newPrice - currentPrice;
    const changePercent = (changeAmount / currentPrice) * 100;

    return {
      symbol: stock.symbol,
      price: newPrice,
      change_percent: changePercent,
      change_amount: changeAmount,
      volume: stock.volume,
      timestamp: new Date().toISOString(),
    };
  }
}
