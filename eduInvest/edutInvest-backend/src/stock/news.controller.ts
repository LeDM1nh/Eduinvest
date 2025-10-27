import { Controller, Get, Param, Query } from '@nestjs/common';
import { NewsService } from './news.service';
import { GetStockNewsDto } from './dto/get-stock-news.dto';

@Controller('api/stocks')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get(':stockId/news')
  async getStockNews(@Param('stockId') stockId: string, @Query() query: GetStockNewsDto) {
    return this.newsService.getStockNews(stockId, query);
  }
}
