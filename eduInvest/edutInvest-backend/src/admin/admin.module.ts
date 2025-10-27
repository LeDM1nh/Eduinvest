import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { Transaction } from '../stock/entities/transaction.entity';
import { UserPortfolio } from '../stock/entities/user-portfolio.entity';
import { UserBalance } from '../stock/entities/user-balance.entity';
import { LearningRecord } from '../stock/entities/learning-record.entity';
import { Stock } from '../stock/entities/stock.entity';
import { StockNews } from '../stock/entities/stock-news.entity';
import { AnalystRating } from '../stock/entities/analyst-rating.entity';
import { StockFinancials } from '../stock/entities/stock-financials.entity';
import { StockLeadership } from '../stock/entities/stock-leadership.entity';
import { StockShareholders } from '../stock/entities/stock-shareholders.entity';
import { StockInsiderTrading } from '../stock/entities/stock-insider-trading.entity';
import { StockCompanyHistory } from '../stock/entities/stock-company-history.entity';
import { AdminService } from './admin.service';
import { AdminController, AdminStockController } from './admin.controller';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AdminAnalyticsController } from './admin-analytics.controller';
import { AdminStockConfigService } from './admin-stock-config.service';
import { AdminStockConfigController } from './admin-stock-config.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Transaction,
      UserPortfolio,
      UserBalance,
      LearningRecord,
      Stock,
      StockNews,
      AnalystRating,
      StockFinancials,
      StockLeadership,
      StockShareholders,
      StockInsiderTrading,
      StockCompanyHistory,
    ]),
  ],
  providers: [AdminService, AdminAnalyticsService, AdminStockConfigService],
  controllers: [AdminController, AdminStockController, AdminAnalyticsController, AdminStockConfigController],
  exports: [AdminService, AdminAnalyticsService, AdminStockConfigService],
})
export class AdminModule {}