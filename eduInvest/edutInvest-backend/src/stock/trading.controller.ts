import { Controller, Post, Get, Body, Query, UseGuards, Request } from '@nestjs/common';
import { TradingService } from './trading.service';
import { BuyStockDto } from './dto/buy-stock.dto';
import { SellStockDto } from './dto/sell-stock.dto';
import { GetTradingHistoryDto } from './dto/get-trading-history.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/trading')
@UseGuards(JwtAuthGuard)
export class TradingController {
  constructor(private readonly tradingService: TradingService) {}

  @Post('buy')
  async buyStock(@Request() req, @Body() buyDto: BuyStockDto) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.tradingService.buyStock(userId, buyDto);
  }

  @Post('sell')
  async sellStock(@Request() req, @Body() sellDto: SellStockDto) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.tradingService.sellStock(userId, sellDto);
  }

  @Get('history')
  async getTradingHistory(@Request() req, @Query() query: GetTradingHistoryDto) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.tradingService.getTradingHistory(userId, query);
  }
}
