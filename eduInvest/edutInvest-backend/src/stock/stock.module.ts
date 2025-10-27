import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stock } from './entities/stock.entity';
import { StockPrice } from './entities/stock-price.entity';
import { UserPortfolio } from './entities/user-portfolio.entity';
import { Transaction } from './entities/transaction.entity';
import { UserBalance } from './entities/user-balance.entity';
import { StockNews } from './entities/stock-news.entity';
import { AnalystRating } from './entities/analyst-rating.entity';
import { StockFinancials } from './entities/stock-financials.entity';
import { StockCompanyInfo } from './entities/stock-company-info.entity';
import { StockLeadership } from './entities/stock-leadership.entity';
import { StockShareholders } from './entities/stock-shareholders.entity';
import { StockInsiderTrading } from './entities/stock-insider-trading.entity';
import { StockCompanyHistory } from './entities/stock-company-history.entity';
import { LearningRecord } from './entities/learning-record.entity';
import { User } from '../user/entities/user.entity';
import { StockService } from './stock.service';
import { PortfolioService } from './portfolio.service';
import { TradingService } from './trading.service';
import { BalanceService } from './balance.service';
import { PsychologyAnalysisService } from './psychology-analysis.service';
import { PsychologyAnalysisController } from './psychology-analysis.controller';
import { PerformanceAnalysisService } from './performance-analysis.service';
import { PerformanceAnalysisController } from './performance-analysis.controller';
import { RedFlagsAnalysisService } from './red-flags-analysis.service';
import { RedFlagsAnalysisController } from './red-flags-analysis.controller';
import { SkillsAnalysisService } from './skills-analysis.service';
import { SkillsAnalysisController } from './skills-analysis.controller';
import { RankingAnalysisService } from './ranking-analysis.service';
import { RankingAnalysisController } from './ranking-analysis.controller';
import { RecommendationsAnalysisService } from './recommendations-analysis.service';
import { RecommendationsAnalysisController } from './recommendations-analysis.controller';
import { MarketService } from './market.service';
import { RealtimeService } from './realtime.service';
import { PerformanceService } from './performance.service';
import { NewsService } from './news.service';
import { RatingsService } from './ratings.service';
import { StockController } from './stock.controller';
import { PortfolioController } from './portfolio.controller';
import { TradingController } from './trading.controller';
import { BalanceController } from './balance.controller';
import { MarketController } from './market.controller';
import { RealtimeController } from './realtime.controller';
import { PerformanceController } from './performance.controller';
import { NewsController } from './news.controller';
import { RatingsController } from './ratings.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Stock,
      StockPrice,
      UserPortfolio,
      Transaction,
      UserBalance,
        StockNews,
        AnalystRating,
        StockFinancials,
        StockCompanyInfo,
        StockLeadership,
        StockShareholders,
        StockInsiderTrading,
        StockCompanyHistory,
        LearningRecord,
        User,
    ]),
  ],
  providers: [
    StockService,
    PortfolioService,
    TradingService,
    BalanceService,
    PsychologyAnalysisService,
    PerformanceAnalysisService,
    RedFlagsAnalysisService,
    SkillsAnalysisService,
    RankingAnalysisService,
    RecommendationsAnalysisService,
    MarketService,
    RealtimeService,
    PerformanceService,
    NewsService,
    RatingsService,
  ],
  controllers: [
    StockController,
    PortfolioController,
    TradingController,
    BalanceController,
    PsychologyAnalysisController,
    PerformanceAnalysisController,
    RedFlagsAnalysisController,
    SkillsAnalysisController,
    RankingAnalysisController,
    RecommendationsAnalysisController,
    MarketController,
    RealtimeController,
    PerformanceController,
    NewsController,
    RatingsController,
  ],
  exports: [
    StockService,
    PortfolioService,
    TradingService,
    BalanceService,
    MarketService,
    RealtimeService,
    PerformanceService,
    NewsService,
    RatingsService,
  ],
})
export class StockModule {}
