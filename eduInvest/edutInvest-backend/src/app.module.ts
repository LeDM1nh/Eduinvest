import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { StockModule } from './stock/stock.module';
import { AdminModule } from './admin/admin.module';
import { User } from './user/entities/user.entity';
import { Stock } from './stock/entities/stock.entity';
import { StockPrice } from './stock/entities/stock-price.entity';
import { UserPortfolio } from './stock/entities/user-portfolio.entity';
import { Transaction } from './stock/entities/transaction.entity';
import { UserBalance } from './stock/entities/user-balance.entity';
import { StockNews } from './stock/entities/stock-news.entity';
import { AnalystRating } from './stock/entities/analyst-rating.entity';
import { StockFinancials } from './stock/entities/stock-financials.entity';
import { StockCompanyInfo } from './stock/entities/stock-company-info.entity';
import { StockLeadership } from './stock/entities/stock-leadership.entity';
import { StockShareholders } from './stock/entities/stock-shareholders.entity';
import { StockInsiderTrading } from './stock/entities/stock-insider-trading.entity';
import { StockCompanyHistory } from './stock/entities/stock-company-history.entity';
import { LearningRecord } from './stock/entities/learning-record.entity';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', '12345678@Abc'),
        database: configService.get('DB_DATABASE', 'eduinvest'),
        entities: [User, Stock, StockPrice, UserPortfolio, Transaction, UserBalance, StockNews, AnalystRating, StockFinancials, StockCompanyInfo, StockLeadership, StockShareholders, StockInsiderTrading, StockCompanyHistory, LearningRecord],
        synchronize: true, // Always synchronize for auto table creation
      }),
      inject: [ConfigService],
    }),
    UserModule,
    AuthModule,
    StockModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
