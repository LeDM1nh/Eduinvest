import { Controller, Get, Param, Query } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { GetAnalystRatingsDto } from './dto/get-analyst-ratings.dto';

@Controller('api/stocks')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Get(':stockId/ratings')
  async getStockRatings(@Param('stockId') stockId: string, @Query() query: GetAnalystRatingsDto) {
    return this.ratingsService.getStockRatings(stockId, query);
  }
}
