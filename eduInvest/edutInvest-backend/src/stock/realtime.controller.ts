import { Controller, Get, Query } from '@nestjs/common';
import { RealtimeService } from './realtime.service';
import { GetRealTimePricesDto } from './dto/real-time.dto';

@Controller('api/stocks')
export class RealtimeController {
  constructor(private readonly realtimeService: RealtimeService) {}

  @Get('real-time-prices')
  async getRealTimePrices(@Query() query: GetRealTimePricesDto) {
    return this.realtimeService.getRealTimePrices(query.symbols);
  }
}
