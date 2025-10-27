import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Stock } from './entities/stock.entity';
import { StockPrice } from './entities/stock-price.entity';
import { StockFinancials } from './entities/stock-financials.entity';
import { StockCompanyInfo } from './entities/stock-company-info.entity';
import { StockLeadership } from './entities/stock-leadership.entity';
import { StockShareholders } from './entities/stock-shareholders.entity';
import { StockInsiderTrading } from './entities/stock-insider-trading.entity';
import { StockCompanyHistory } from './entities/stock-company-history.entity';
import { StockNews } from './entities/stock-news.entity';
import { AnalystRating } from './entities/analyst-rating.entity';
import { GetStocksDto, SortBy } from './dto/get-stocks.dto';
import { GetStockPricesDto } from './dto/get-stock-prices.dto';
import { GetStockDetailDto } from './dto/get-stock-detail.dto';
import { GetStockFinancialsDto } from './dto/get-stock-financials.dto';
import { GetStockShareholdersDto } from './dto/get-stock-shareholders.dto';
import { GetStockCompanyInfoDto } from './dto/get-stock-company-info.dto';
import { GetStockCompanyHistoryDto } from './dto/get-stock-company-history.dto';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(StockPrice)
    private stockPriceRepository: Repository<StockPrice>,
    @InjectRepository(StockFinancials)
    private stockFinancialsRepository: Repository<StockFinancials>,
    @InjectRepository(StockCompanyInfo)
    private stockCompanyInfoRepository: Repository<StockCompanyInfo>,
    @InjectRepository(StockLeadership)
    private stockLeadershipRepository: Repository<StockLeadership>,
    @InjectRepository(StockShareholders)
    private stockShareholdersRepository: Repository<StockShareholders>,
    @InjectRepository(StockInsiderTrading)
    private stockInsiderTradingRepository: Repository<StockInsiderTrading>,
    @InjectRepository(StockCompanyHistory)
    private stockCompanyHistoryRepository: Repository<StockCompanyHistory>,
    @InjectRepository(StockNews)
    private stockNewsRepository: Repository<StockNews>,
    @InjectRepository(AnalystRating)
    private analystRatingRepository: Repository<AnalystRating>,
  ) {}

  async findAll(query: GetStocksDto) {
    const { page, limit, sector, exchange, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.stockRepository
      .createQueryBuilder('stock')
      .where('stock.isActive = :isActive', { isActive: true });

    // Apply filters
    if (sector) {
      queryBuilder.andWhere('stock.sector = :sector', { sector });
    }

    if (exchange) {
      queryBuilder.andWhere('stock.exchange = :exchange', { exchange });
    }

    if (search) {
      queryBuilder.andWhere(
        '(stock.symbol ILIKE :search OR stock.name ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Apply sorting
    const sortField = this.getSortField(sortBy);
    queryBuilder.orderBy(`stock.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    const [stocks, total] = await queryBuilder.getManyAndCount();

    return {
      data: stocks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySymbol(symbol: string): Promise<Stock> {
    const stock = await this.stockRepository.findOne({
      where: { symbol, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with symbol ${symbol} not found`);
    }

    return stock;
  }

  async getStockBySymbol(symbol: string) {
    const stock = await this.stockRepository.findOne({
      where: { symbol, isActive: true },
      select: ['id', 'symbol', 'name', 'currentPrice', 'changePercent', 'changeAmount', 'annualPriceChangePercent', 'adminReasoning']
    });

    if (!stock) {
      throw new NotFoundException(`Stock with symbol ${symbol} not found`);
    }

    return {
      id: stock.id,
      symbol: stock.symbol,
      name: stock.name,
      current_price: parseFloat(stock.currentPrice.toString()),
      change_percent: parseFloat(stock.changePercent.toString()),
      change_amount: parseFloat(stock.changeAmount.toString()),
      annual_price_change_percent: stock.annualPriceChangePercent ? parseFloat(stock.annualPriceChangePercent.toString()) : null,
      admin_reasoning: stock.adminReasoning || null,
    };
  }

  async getStockDetail(stockId: string, query: GetStockDetailDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const basicInfo = {
      id: stock.id,
      symbol: stock.symbol,
      name: stock.name,
      current_price: parseFloat(stock.currentPrice.toString()),
      change_percent: parseFloat(stock.changePercent.toString()),
      change_amount: parseFloat(stock.changeAmount.toString()),
      volume: stock.volume,
      market_cap: stock.marketCap,
      pe_ratio: stock.peRatio ? parseFloat(stock.peRatio.toString()) : null,
      pb_ratio: stock.pbRatio ? parseFloat(stock.pbRatio.toString()) : null,
      eps: stock.eps ? parseFloat(stock.eps.toString()) : null,
      roe: stock.roe ? parseFloat(stock.roe.toString()) : null,
      sector: stock.sector,
      industry: stock.industry,
      exchange: stock.exchange,
      high_52w: stock.high52w ? parseFloat(stock.high52w.toString()) : null,
      low_52w: stock.low52w ? parseFloat(stock.low52w.toString()) : null,
      annual_price_change_percent: stock.annualPriceChangePercent ? parseFloat(stock.annualPriceChangePercent.toString()) : null,
      admin_reasoning: stock.adminReasoning || null,
      avg_volume: stock.avgVolume,
      beta: stock.beta ? parseFloat(stock.beta.toString()) : null,
      dividend: parseFloat(stock.dividend.toString()),
      dividend_yield: parseFloat(stock.dividendYield.toString()),
      shares_outstanding: stock.sharesOutstanding,
      float_shares: stock.floatShares,
      insider_ownership: stock.insiderOwnership ? parseFloat(stock.insiderOwnership.toString()) : null,
      institutional_ownership: stock.institutionalOwnership ? parseFloat(stock.institutionalOwnership.toString()) : null,
      
      // Technical Analysis Fields
      rsi_14: stock.rsi14 ? parseFloat(stock.rsi14.toString()) : null,
      macd_signal: stock.macdSignal,
      macd_value: stock.macdValue ? parseFloat(stock.macdValue.toString()) : null,
      ma_20: stock.ma20 ? parseFloat(stock.ma20.toString()) : null,
      ma_50: stock.ma50 ? parseFloat(stock.ma50.toString()) : null,
      ma_200: stock.ma200 ? parseFloat(stock.ma200.toString()) : null,
      support_level: stock.supportLevel ? parseFloat(stock.supportLevel.toString()) : null,
      resistance_level: stock.resistanceLevel ? parseFloat(stock.resistanceLevel.toString()) : null,
      volatility: stock.volatility ? parseFloat(stock.volatility.toString()) : null,
      price_target: stock.priceTarget ? parseFloat(stock.priceTarget.toString()) : null,
      analyst_consensus: stock.analystConsensus,
      price_range_52w: {
        high: stock.high52w ? parseFloat(stock.high52w.toString()) : null,
        low: stock.low52w ? parseFloat(stock.low52w.toString()) : null,
        current: parseFloat(stock.currentPrice.toString())
      },
      market_status: stock.marketStatus,
      next_earnings_date: stock.nextEarningsDate ? (stock.nextEarningsDate instanceof Date ? stock.nextEarningsDate.toISOString().split('T')[0] : String(stock.nextEarningsDate)) : null,
      ex_dividend_date: stock.exDividendDate ? (stock.exDividendDate instanceof Date ? stock.exDividendDate.toISOString().split('T')[0] : String(stock.exDividendDate)) : null,
      dividend_payment_date: stock.dividendPaymentDate ? (stock.dividendPaymentDate instanceof Date ? stock.dividendPaymentDate.toISOString().split('T')[0] : String(stock.dividendPaymentDate)) : null,
      
      created_at: stock.createdAt.toISOString(),
      updated_at: stock.updatedAt.toISOString(),
    };

    // Get today's trading session data
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayPrice = await this.stockPriceRepository.findOne({
      where: { 
        stockId: stock.id,
        date: today
      },
      order: { createdAt: 'DESC' }
    });

    const tradingSession = todayPrice ? {
      open: parseFloat(todayPrice.openPrice.toString()),
      high: parseFloat(todayPrice.highPrice.toString()),
      low: parseFloat(todayPrice.lowPrice.toString()),
      close: parseFloat(todayPrice.closePrice.toString()),
      prev_close: parseFloat(stock.currentPrice.toString()) - parseFloat(stock.changeAmount.toString())
    } : {
      open: parseFloat(stock.currentPrice.toString()),
      high: parseFloat(stock.currentPrice.toString()),
      low: parseFloat(stock.currentPrice.toString()),
      close: parseFloat(stock.currentPrice.toString()),
      prev_close: parseFloat(stock.currentPrice.toString()) - parseFloat(stock.changeAmount.toString())
    };

    // Add trading session to basic info
    const enhancedBasicInfo = {
      ...basicInfo,
      trading_session: tradingSession
    };

    // Nếu không yêu cầu Red Flags, chỉ trả về thông tin cơ bản
    if (!query.includeRedFlags) {
      return enhancedBasicInfo;
    }

    // Lấy thông tin chi tiết với Red Flags
    const [
      financials,
      companyInfo,
      leadership,
      shareholders,
      insiderTrading,
      news,
      ratings
    ] = await Promise.all([
      this.stockFinancialsRepository.find({
        where: { stockId: stock.id },
        order: { createdAt: 'DESC' },
        take: 10
      }),
      this.stockCompanyInfoRepository.findOne({
        where: { stockId: stock.id }
      }),
      this.stockLeadershipRepository.find({
        where: { stockId: stock.id },
        order: { createdAt: 'ASC' }
      }),
      this.stockShareholdersRepository.find({
        where: { stockId: stock.id },
        order: { rank: 'ASC' }
      }),
      this.stockInsiderTradingRepository.find({
        where: { stockId: stock.id },
        order: { tradingDate: 'DESC' },
        take: 20
      }),
      this.stockNewsRepository.find({
        where: { stockId: stock.id, isActive: true },
        order: { publishedAt: 'DESC' },
        take: 10
      }),
      this.analystRatingRepository.find({
        where: { stockId: stock.id, isActive: true },
        order: { publishedAt: 'DESC' },
        take: 10
      })
    ]);

    return {
      ...enhancedBasicInfo,
      financials: financials.map(f => ({
        id: f.id,
        period: f.period,
        period_type: f.periodType,
        revenue: f.revenue ? parseFloat(f.revenue.toString()) : null,
        profit: f.profit ? parseFloat(f.profit.toString()) : null,
        eps: f.eps ? parseFloat(f.eps.toString()) : null,
        growth_percent: f.growthPercent ? parseFloat(f.growthPercent.toString()) : null,
        current_assets: f.currentAssets ? parseFloat(f.currentAssets.toString()) : null,
        total_assets: f.totalAssets ? parseFloat(f.totalAssets.toString()) : null,
        short_term_debt: f.shortTermDebt ? parseFloat(f.shortTermDebt.toString()) : null,
        long_term_debt: f.longTermDebt ? parseFloat(f.longTermDebt.toString()) : null,
        equity: f.equity ? parseFloat(f.equity.toString()) : null,
        operating_cash_flow: f.operatingCashFlow ? parseFloat(f.operatingCashFlow.toString()) : null,
        roe: f.roe ? parseFloat(f.roe.toString()) : null,
        roa: f.roa ? parseFloat(f.roa.toString()) : null,
        debt_equity_ratio: f.debtEquityRatio ? parseFloat(f.debtEquityRatio.toString()) : null,
        current_ratio: f.currentRatio ? parseFloat(f.currentRatio.toString()) : null,
        is_red_flag: f.isRedFlag,
        red_flag_reason: f.redFlagReason,
        created_at: f.createdAt.toISOString(),
      })),
      company_info: companyInfo ? {
        id: companyInfo.id,
        full_name: companyInfo.fullName,
        founded_year: companyInfo.foundedYear,
        headquarters: companyInfo.headquarters,
        website: companyInfo.website,
        phone: companyInfo.phone,
        tax_code: companyInfo.taxCode,
        listing_date: companyInfo.listingDate ? (companyInfo.listingDate instanceof Date ? companyInfo.listingDate.toISOString().split('T')[0] : String(companyInfo.listingDate)) : null,
        charter_capital: companyInfo.charterCapital ? parseFloat(companyInfo.charterCapital.toString()) : null,
        par_value: companyInfo.parValue ? parseFloat(companyInfo.parValue.toString()) : null,
        registration_date: companyInfo.registrationDate ? (companyInfo.registrationDate instanceof Date ? companyInfo.registrationDate.toISOString().split('T')[0] : String(companyInfo.registrationDate)) : null,
        licensing_authority: companyInfo.licensingAuthority,
        status: companyInfo.status,
        is_red_flag: companyInfo.isRedFlag,
        red_flag_reason: companyInfo.redFlagReason,
      } : null,
      leadership: leadership.map(l => ({
        id: l.id,
        position: l.position,
        name: l.name,
        experience_years: l.experienceYears,
        is_red_flag: l.isRedFlag,
        red_flag_reason: l.redFlagReason,
      })),
      shareholders: shareholders.map(s => ({
        id: s.id,
        rank: s.rank,
        name: s.name,
        shares: s.shares,
        percentage: s.percentage ? parseFloat(s.percentage.toString()) : null,
        type: s.type,
        is_red_flag: s.isRedFlag,
        red_flag_reason: s.redFlagReason,
      })),
      insider_trading: insiderTrading.map(i => ({
        id: i.id,
        name: i.name,
        position: i.position,
        action: i.action,
        shares: i.shares,
        price: i.price ? parseFloat(i.price.toString()) : null,
        trading_date: i.tradingDate ? (i.tradingDate instanceof Date ? i.tradingDate.toISOString().split('T')[0] : String(i.tradingDate)) : null,
        is_red_flag: i.isRedFlag,
        red_flag_reason: i.redFlagReason,
      })),
      news: news.map(n => ({
        id: n.id,
        title: n.title,
        content: n.content,
        summary: n.summary,
        source: n.source,
        url: n.url,
        image_url: n.imageUrl,
        sentiment: n.sentiment,
        sentiment_score: n.sentimentScore,
        published_at: n.publishedAt.toISOString(),
        is_red_flag: n.isRedFlag,
        red_flag_reason: n.redFlagReason,
      })),
      ratings: ratings.map(r => ({
        id: r.id,
        analyst_name: r.analystName,
        firm_name: r.firmName,
        rating: r.rating,
        target_price: r.targetPrice,
        current_price: r.currentPrice,
        recommendation: r.recommendation,
        analysis: r.analysis,
        report_url: r.reportUrl,
        published_at: r.publishedAt.toISOString(),
        is_red_flag: r.isRedFlag,
        red_flag_reason: r.redFlagReason,
      })),
    };
  }

  async getStockPrices(stockId: string, query: GetStockPricesDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }
    
    const { from, to, period, limit } = query;
    const queryBuilder = this.stockPriceRepository
      .createQueryBuilder('price')
      .where('price.stockId = :stockId', { stockId: stock.id })
      .orderBy('price.date', 'DESC');

    if (from) {
      queryBuilder.andWhere('price.date >= :from', { from });
    }

    if (to) {
      queryBuilder.andWhere('price.date <= :to', { to });
    }

    queryBuilder.take(limit);

    const prices = await queryBuilder.getMany();

    return {
      data: prices.map(price => ({
        date: price.date instanceof Date ? price.date.toISOString().split('T')[0] : price.date,
        open: parseFloat(price.openPrice.toString()),
        high: parseFloat(price.highPrice.toString()),
        low: parseFloat(price.lowPrice.toString()),
        close: parseFloat(price.closePrice.toString()),
        volume: price.volume,
      })),
    };
  }

  async getStockFinancials(stockId: string, query: GetStockFinancialsDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { limit, offset, periodType, period, sortOrder, includeRedFlags } = query;
    
    const queryBuilder = this.stockFinancialsRepository
      .createQueryBuilder('financials')
      .where('financials.stockId = :stockId', { stockId: stock.id })
      .orderBy('financials.createdAt', sortOrder.toUpperCase() as 'ASC' | 'DESC');

    if (periodType) {
      queryBuilder.andWhere('financials.periodType = :periodType', { periodType });
    }

    if (period) {
      queryBuilder.andWhere('financials.period ILIKE :period', { period: `%${period}%` });
    }

    if (includeRedFlags) {
      // Only show red flag financials when explicitly requested
      queryBuilder.andWhere('financials.isRedFlag = :isRedFlag', { isRedFlag: true });
    }

    queryBuilder.skip(offset).take(limit);

    const [financials, total] = await queryBuilder.getManyAndCount();

    return {
      data: financials.map(f => ({
        id: f.id,
        period: f.period,
        period_type: f.periodType,
        revenue: f.revenue ? parseFloat(f.revenue.toString()) : null,
        profit: f.profit ? parseFloat(f.profit.toString()) : null,
        eps: f.eps ? parseFloat(f.eps.toString()) : null,
        growth_percent: f.growthPercent ? parseFloat(f.growthPercent.toString()) : null,
        current_assets: f.currentAssets ? parseFloat(f.currentAssets.toString()) : null,
        long_term_assets: f.longTermAssets ? parseFloat(f.longTermAssets.toString()) : null,
        total_assets: f.totalAssets ? parseFloat(f.totalAssets.toString()) : null,
        short_term_debt: f.shortTermDebt ? parseFloat(f.shortTermDebt.toString()) : null,
        long_term_debt: f.longTermDebt ? parseFloat(f.longTermDebt.toString()) : null,
        equity: f.equity ? parseFloat(f.equity.toString()) : null,
        operating_cash_flow: f.operatingCashFlow ? parseFloat(f.operatingCashFlow.toString()) : null,
        investing_cash_flow: f.investingCashFlow ? parseFloat(f.investingCashFlow.toString()) : null,
        financing_cash_flow: f.financingCashFlow ? parseFloat(f.financingCashFlow.toString()) : null,
        net_cash_change: f.netCashChange ? parseFloat(f.netCashChange.toString()) : null,
        roe: f.roe ? parseFloat(f.roe.toString()) : null,
        roa: f.roa ? parseFloat(f.roa.toString()) : null,
        debt_equity_ratio: f.debtEquityRatio ? parseFloat(f.debtEquityRatio.toString()) : null,
        current_ratio: f.currentRatio ? parseFloat(f.currentRatio.toString()) : null,
        is_red_flag: f.isRedFlag,
        red_flag_reason: f.redFlagReason,
        created_at: f.createdAt.toISOString(),
      })),
      pagination: {
        offset,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getStockShareholders(stockId: string, query: GetStockShareholdersDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { limit, offset, type, minRank, maxRank, search, sortOrder, includeRedFlags } = query;
    
    const queryBuilder = this.stockShareholdersRepository
      .createQueryBuilder('shareholders')
      .where('shareholders.stockId = :stockId', { stockId: stock.id })
      .orderBy('shareholders.rank', sortOrder.toUpperCase() as 'ASC' | 'DESC');

    if (type) {
      queryBuilder.andWhere('shareholders.type = :type', { type });
    }

    if (minRank) {
      queryBuilder.andWhere('shareholders.rank >= :minRank', { minRank });
    }

    if (maxRank) {
      queryBuilder.andWhere('shareholders.rank <= :maxRank', { maxRank });
    }

    if (search) {
      queryBuilder.andWhere('shareholders.name ILIKE :search', { search: `%${search}%` });
    }

    if (includeRedFlags) {
      // Only show red flag shareholders when explicitly requested
      queryBuilder.andWhere('shareholders.isRedFlag = :isRedFlag', { isRedFlag: true });
    }

    queryBuilder.skip(offset).take(limit);

    const [shareholders, total] = await queryBuilder.getManyAndCount();

    return {
      data: shareholders.map(s => ({
        id: s.id,
        rank: s.rank,
        name: s.name,
        shares: s.shares,
        percentage: s.percentage ? parseFloat(s.percentage.toString()) : null,
        type: s.type,
        is_red_flag: s.isRedFlag,
        red_flag_reason: s.redFlagReason,
        created_at: s.createdAt.toISOString(),
      })),
      pagination: {
        offset,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getStockCompanyInfo(stockId: string, query: GetStockCompanyInfoDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { includeRedFlags, includeHistory, historyLimit, includeLeadership, leadershipLimit } = query;
    
    // Get company info
    const companyInfo = await this.stockCompanyInfoRepository.findOne({
      where: { stockId: stock.id },
    });

    // If no company info exists, return null
    if (!companyInfo) {
      return {
        data: null,
        message: 'Company information not available'
      };
    }

    // Check if we should include red flags
    if (includeRedFlags && !companyInfo.isRedFlag) {
      return {
        data: null,
        message: 'No red flags found for company information'
      };
    }

    const result: any = {
      id: companyInfo.id,
      full_name: companyInfo.fullName,
      founded_year: companyInfo.foundedYear,
      headquarters: companyInfo.headquarters,
      website: companyInfo.website,
      phone: companyInfo.phone,
      tax_code: companyInfo.taxCode,
      listing_date: companyInfo.listingDate ? (companyInfo.listingDate instanceof Date ? companyInfo.listingDate.toISOString().split('T')[0] : String(companyInfo.listingDate)) : null,
      charter_capital: companyInfo.charterCapital ? parseFloat(companyInfo.charterCapital.toString()) : null,
      par_value: companyInfo.parValue ? parseFloat(companyInfo.parValue.toString()) : null,
      registration_date: companyInfo.registrationDate ? (companyInfo.registrationDate instanceof Date ? companyInfo.registrationDate.toISOString().split('T')[0] : String(companyInfo.registrationDate)) : null,
      licensing_authority: companyInfo.licensingAuthority,
      status: companyInfo.status,
      is_red_flag: companyInfo.isRedFlag,
      red_flag_reason: companyInfo.redFlagReason,
      created_at: companyInfo.createdAt.toISOString(),
    };

    // Include company history if requested
    if (includeHistory) {
      const history = await this.stockCompanyHistoryRepository.find({
        where: { stockId: stock.id },
        order: { year: 'DESC' },
        take: historyLimit || 10
      });

      result.history = history.map(h => ({
        id: h.id,
        year: h.year,
        event_title: h.eventTitle,
        event_description: h.eventDescription,
        event_type: h.eventType,
        is_red_flag: h.isRedFlag,
        red_flag_reason: h.redFlagReason,
        created_at: h.createdAt.toISOString(),
      }));
    }

    // Include leadership information if requested
    if (includeLeadership) {
      const leadership = await this.stockLeadershipRepository.find({
        where: { stockId: stock.id },
        order: { createdAt: 'ASC' },
        take: leadershipLimit || 20
      });

      result.leadership = leadership.map(l => ({
        id: l.id,
        position: l.position,
        name: l.name,
        experience_years: l.experienceYears,
        is_red_flag: l.isRedFlag,
        red_flag_reason: l.redFlagReason,
        created_at: l.createdAt.toISOString(),
      }));
    }

    return {
      data: result
    };
  }

  async getStockCompanyHistory(stockId: string, query: GetStockCompanyHistoryDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { limit, offset, eventType, year, fromYear, toYear, search, sortOrder, includeRedFlags } = query;
    
    const queryBuilder = this.stockCompanyHistoryRepository
      .createQueryBuilder('history')
      .where('history.stockId = :stockId', { stockId: stock.id })
      .orderBy('history.year', sortOrder.toUpperCase() as 'ASC' | 'DESC');

    if (eventType) {
      queryBuilder.andWhere('history.eventType = :eventType', { eventType });
    }

    if (year) {
      queryBuilder.andWhere('history.year = :year', { year });
    }

    if (fromYear) {
      queryBuilder.andWhere('history.year >= :fromYear', { fromYear });
    }

    if (toYear) {
      queryBuilder.andWhere('history.year <= :toYear', { toYear });
    }

    if (search) {
      queryBuilder.andWhere(
        '(history.eventTitle ILIKE :search OR history.eventDescription ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (includeRedFlags) {
      // Only show red flag history when explicitly requested
      queryBuilder.andWhere('history.isRedFlag = :isRedFlag', { isRedFlag: true });
    }

    queryBuilder.skip(offset).take(limit);

    const [history, total] = await queryBuilder.getManyAndCount();

    return {
      data: history.map(h => ({
        id: h.id,
        year: h.year,
        event_title: h.eventTitle,
        event_description: h.eventDescription,
        event_type: h.eventType,
        is_red_flag: h.isRedFlag,
        red_flag_reason: h.redFlagReason,
        created_at: h.createdAt.toISOString(),
      })),
      pagination: {
        offset,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private getSortField(sortBy: SortBy): string {
    switch (sortBy) {
      case SortBy.PRICE:
        return 'currentPrice';
      case SortBy.CHANGE:
        return 'changePercent';
      case SortBy.VOLUME:
        return 'volume';
      case SortBy.MARKET_CAP:
        return 'marketCap';
      default:
        return 'currentPrice';
    }
  }
}
