import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/balance')
@UseGuards(JwtAuthGuard)
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get()
  async getUserBalance(@Request() req) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.balanceService.getUserBalance(userId);
  }
}
