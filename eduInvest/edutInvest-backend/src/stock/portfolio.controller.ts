import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/portfolio')
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get()
  async getUserPortfolio(@Request() req) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.portfolioService.getUserPortfolio(userId);
  }

  @Get('statistics')
  async getPortfolioStatistics(@Request() req) {
    const userId = req.user.id; // Assuming JWT payload has user id
    return this.portfolioService.getPortfolioStatistics(userId);
  }
}
