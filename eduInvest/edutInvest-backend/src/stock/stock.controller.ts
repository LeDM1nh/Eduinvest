import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { StockService } from './stock.service';
import { GetStocksDto } from './dto/get-stocks.dto';
import { GetStockPricesDto } from './dto/get-stock-prices.dto';
import { GetStockDetailDto } from './dto/get-stock-detail.dto';
import { GetStockFinancialsDto } from './dto/get-stock-financials.dto';
import { GetStockShareholdersDto } from './dto/get-stock-shareholders.dto';
import { GetStockCompanyInfoDto } from './dto/get-stock-company-info.dto';
import { GetStockCompanyHistoryDto } from './dto/get-stock-company-history.dto';

@Controller('api/stocks')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  async getStocks(@Query() query: GetStocksDto) {
    return this.stockService.findAll(query);
  }

  @Get('symbol/:symbol')
  async getStockBySymbol(@Param('symbol') symbol: string) {
    return this.stockService.getStockBySymbol(symbol);
  }

  @Get(':stockId')
  async getStockDetail(@Param('stockId') stockId: string, @Query() query: GetStockDetailDto) {
    return this.stockService.getStockDetail(stockId, query);
  }

  @Get(':stockId/prices')
  async getStockPrices(@Param('stockId') stockId: string, @Query() query: GetStockPricesDto) {
    return this.stockService.getStockPrices(stockId, query);
  }

  @Get(':stockId/financials')
  async getStockFinancials(@Param('stockId') stockId: string, @Query() query: GetStockFinancialsDto) {
    return this.stockService.getStockFinancials(stockId, query);
  }

  @Get(':stockId/shareholders')
  async getStockShareholders(@Param('stockId') stockId: string, @Query() query: GetStockShareholdersDto) {
    return this.stockService.getStockShareholders(stockId, query);
  }

  @Get(':stockId/company-info')
  async getStockCompanyInfo(@Param('stockId') stockId: string, @Query() query: GetStockCompanyInfoDto) {
    return this.stockService.getStockCompanyInfo(stockId, query);
  }

  @Get(':stockId/company-history')
  async getStockCompanyHistory(@Param('stockId') stockId: string, @Query() query: GetStockCompanyHistoryDto) {
    return this.stockService.getStockCompanyHistory(stockId, query);
  }
}
