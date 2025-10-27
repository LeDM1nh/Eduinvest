import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './entities/stock.entity';

@Injectable()
export class MarketService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getMarketOverview() {
    const stocks = await this.stockRepository.find({
      where: { isActive: true },
      order: { currentPrice: 'DESC' },
    });

    const totalStocks = stocks.length;
    const advancingStocks = stocks.filter(s => parseFloat(s.changePercent.toString()) > 0).length;
    const decliningStocks = stocks.filter(s => parseFloat(s.changePercent.toString()) < 0).length;
    const unchangedStocks = stocks.filter(s => parseFloat(s.changePercent.toString()) === 0).length;

    const totalMarketCap = stocks.reduce((sum, stock) => sum + (stock.marketCap || 0), 0);
    const totalVolume = stocks.reduce((sum, stock) => {
      const volumeStr = stock.volume?.replace(/[^\d.]/g, '') || '0';
      return sum + parseFloat(volumeStr);
    }, 0);

    // Top gainers (top 5)
    const topGainers = stocks
      .filter(s => parseFloat(s.changePercent.toString()) > 0)
      .sort((a, b) => parseFloat(b.changePercent.toString()) - parseFloat(a.changePercent.toString()))
      .slice(0, 5)
      .map(stock => ({
        symbol: stock.symbol,
        name: stock.name,
        price: parseFloat(stock.currentPrice.toString()),
        change_percent: parseFloat(stock.changePercent.toString()),
      }));

    // Top losers (bottom 5)
    const topLosers = stocks
      .filter(s => parseFloat(s.changePercent.toString()) < 0)
      .sort((a, b) => parseFloat(a.changePercent.toString()) - parseFloat(b.changePercent.toString()))
      .slice(0, 5)
      .map(stock => ({
        symbol: stock.symbol,
        name: stock.name,
        price: parseFloat(stock.currentPrice.toString()),
        change_percent: parseFloat(stock.changePercent.toString()),
      }));

    // Most active (top 5 by volume)
    const mostActive = stocks
      .sort((a, b) => {
        const volumeA = parseFloat(a.volume?.replace(/[^\d.]/g, '') || '0');
        const volumeB = parseFloat(b.volume?.replace(/[^\d.]/g, '') || '0');
        return volumeB - volumeA;
      })
      .slice(0, 5)
      .map(stock => ({
        symbol: stock.symbol,
        name: stock.name,
        volume: stock.volume,
        price: parseFloat(stock.currentPrice.toString()),
      }));

    return {
      total_stocks: totalStocks,
      advancing_stocks: advancingStocks,
      declining_stocks: decliningStocks,
      unchanged_stocks: unchangedStocks,
      market_cap: totalMarketCap,
      volume: totalVolume,
      top_gainers: topGainers,
      top_losers: topLosers,
      most_active: mostActive,
    };
  }

  async getMarketSectors() {
    const stocks = await this.stockRepository.find({
      where: { isActive: true },
    });

    // Group stocks by sector
    const sectorGroups = stocks.reduce((groups, stock) => {
      const sector = stock.sector || 'Khác';
      if (!groups[sector]) {
        groups[sector] = [];
      }
      groups[sector].push(stock);
      return groups;
    }, {} as Record<string, Stock[]>);

    const sectorData = Object.entries(sectorGroups).map(([sector, sectorStocks]) => {
      const stockCount = sectorStocks.length;
      const avgChange = sectorStocks.reduce((sum, stock) => 
        sum + parseFloat(stock.changePercent.toString()), 0
      ) / stockCount;
      const totalMarketCap = sectorStocks.reduce((sum, stock) => 
        sum + (stock.marketCap || 0), 0
      );
      
      // Find top performing stock in sector
      const topStock = sectorStocks.reduce((top, current) => 
        parseFloat(current.changePercent.toString()) > parseFloat(top.changePercent.toString()) ? current : top
      );

      return {
        sector,
        stock_count: stockCount,
        avg_change: avgChange,
        total_market_cap: totalMarketCap,
        top_stock: {
          symbol: topStock.symbol,
          name: topStock.name,
          price: parseFloat(topStock.currentPrice.toString()),
          change_percent: parseFloat(topStock.changePercent.toString()),
        },
      };
    });

    // Sort by market cap
    sectorData.sort((a, b) => b.total_market_cap - a.total_market_cap);

    return {
      data: sectorData,
    };
  }
}
