import { Controller, Get } from '@nestjs/common';
import { MarketService } from './market.service';

@Controller('api/market')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get('overview')
  async getMarketOverview() {
    return this.marketService.getMarketOverview();
  }

  @Get('sectors')
  async getMarketSectors() {
    return this.marketService.getMarketSectors();
  }
}
