import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';

// Entities
import { Stock } from '../stock/entities/stock.entity';
import { StockNews } from '../stock/entities/stock-news.entity';
import { AnalystRating } from '../stock/entities/analyst-rating.entity';
import { StockFinancials } from '../stock/entities/stock-financials.entity';
import { StockLeadership } from '../stock/entities/stock-leadership.entity';
import { StockShareholders } from '../stock/entities/stock-shareholders.entity';
import { StockInsiderTrading } from '../stock/entities/stock-insider-trading.entity';
import { StockCompanyHistory, EventType } from '../stock/entities/stock-company-history.entity';

// DTOs
import { CreateStockNewsDto } from './dto/create-stock-news.dto';
import { UpdateStockNewsDto } from './dto/update-stock-news.dto';
import { GetStockNewsDto } from './dto/get-stock-news.dto';
import { CreateAnalystRatingDto } from './dto/create-analyst-rating.dto';
import { UpdateAnalystRatingDto } from './dto/update-analyst-rating.dto';
import { GetAnalystRatingDto } from './dto/get-analyst-rating.dto';
import { CreateStockFinancialsDto } from './dto/create-stock-financials.dto';
import { UpdateStockFinancialsDto } from './dto/update-stock-financials.dto';
import { GetStockFinancialsDto } from './dto/get-stock-financials.dto';
import { CreateStockLeadershipDto } from './dto/create-stock-leadership.dto';
import { UpdateStockLeadershipDto } from './dto/update-stock-leadership.dto';
import { GetStockLeadershipDto } from './dto/get-stock-leadership.dto';
import { CreateStockShareholdersDto } from './dto/create-stock-shareholders.dto';
import { UpdateStockShareholdersDto } from './dto/update-stock-shareholders.dto';
import { GetStockShareholdersDto } from './dto/get-stock-shareholders.dto';
import { CreateStockInsiderTradingDto } from './dto/create-stock-insider-trading.dto';
import { UpdateStockInsiderTradingDto } from './dto/update-stock-insider-trading.dto';
import { GetStockInsiderTradingDto } from './dto/get-stock-insider-trading.dto';
import { CreateStockCompanyHistoryDto } from './dto/create-stock-company-history.dto';
import { UpdateStockCompanyHistoryDto } from './dto/update-stock-company-history.dto';
import { GetStockCompanyHistoryDto } from './dto/get-stock-company-history.dto';

@Injectable()
export class AdminStockConfigService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(StockNews)
    private stockNewsRepository: Repository<StockNews>,
    @InjectRepository(AnalystRating)
    private analystRatingRepository: Repository<AnalystRating>,
    @InjectRepository(StockFinancials)
    private stockFinancialsRepository: Repository<StockFinancials>,
    @InjectRepository(StockLeadership)
    private stockLeadershipRepository: Repository<StockLeadership>,
    @InjectRepository(StockShareholders)
    private stockShareholdersRepository: Repository<StockShareholders>,
    @InjectRepository(StockInsiderTrading)
    private stockInsiderTradingRepository: Repository<StockInsiderTrading>,
    @InjectRepository(StockCompanyHistory)
    private stockCompanyHistoryRepository: Repository<StockCompanyHistory>,
  ) {}

  // ==================== HELPER METHODS ====================
  private async validateStockExists(stockId: string): Promise<Stock> {
    const stock = await this.stockRepository.findOne({ where: { id: stockId } });
    if (!stock) {
      throw new NotFoundException('Stock not found');
    }
    return stock;
  }

  private buildPaginationResponse(data: any[], total: number, page: number, limit: number) {
    const totalPages = Math.ceil(total / limit);
    return {
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  // ==================== STOCK NEWS ====================
  async createStockNews(stockId: string, createStockNewsDto: CreateStockNewsDto) {
    await this.validateStockExists(stockId);

    const stockNews = this.stockNewsRepository.create({
      ...createStockNewsDto,
      stockId,
      publishedAt: new Date(createStockNewsDto.publishedAt),
    });

    const savedNews = await this.stockNewsRepository.save(stockNews);

    return {
      success: true,
      data: {
        id: savedNews.id,
        stockId: savedNews.stockId,
        title: savedNews.title,
        content: savedNews.content,
        summary: savedNews.summary,
        source: savedNews.source,
        url: savedNews.url,
        imageUrl: savedNews.imageUrl,
        sentiment: savedNews.sentiment,
        sentimentScore: savedNews.sentimentScore,
        publishedAt: savedNews.publishedAt,
        isActive: savedNews.isActive,
        isRedFlag: savedNews.isRedFlag,
        redFlagReason: savedNews.redFlagReason,
        createdAt: savedNews.createdAt,
      },
    };
  }

  async getStockNews(stockId: string, query: GetStockNewsDto) {
    await this.validateStockExists(stockId);

    const { search, sentiment, isRedFlag, source, startDate, endDate, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockNewsRepository
      .createQueryBuilder('news')
      .where('news.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere(
        '(news.title ILIKE :search OR news.content ILIKE :search OR news.summary ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (sentiment) {
      queryBuilder.andWhere('news.sentiment = :sentiment', { sentiment });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('news.isRedFlag = :isRedFlag', { isRedFlag });
    }

    if (source) {
      queryBuilder.andWhere('news.source ILIKE :source', { source: `%${source}%` });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('news.publishedAt BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    queryBuilder
      .orderBy('news.publishedAt', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [news, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(news, total, pageNum, limitNum),
    };
  }

  async updateStockNews(stockId: string, newsId: string, updateStockNewsDto: UpdateStockNewsDto) {
    await this.validateStockExists(stockId);

    const news = await this.stockNewsRepository.findOne({
      where: { id: newsId, stockId },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    const updateData: any = { ...updateStockNewsDto };
    if (updateStockNewsDto.publishedAt) {
      updateData.publishedAt = new Date(updateStockNewsDto.publishedAt);
    }

    await this.stockNewsRepository.update(newsId, updateData);
    const updatedNews = await this.stockNewsRepository.findOne({ where: { id: newsId } });

    return {
      success: true,
      data: updatedNews,
    };
  }

  async deleteStockNews(stockId: string, newsId: string) {
    await this.validateStockExists(stockId);

    const news = await this.stockNewsRepository.findOne({
      where: { id: newsId, stockId },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    await this.stockNewsRepository.delete(newsId);

    return {
      success: true,
      message: 'News deleted successfully',
    };
  }

  // ==================== ANALYST RATINGS ====================
  async createAnalystRating(stockId: string, createAnalystRatingDto: CreateAnalystRatingDto) {
    await this.validateStockExists(stockId);

    const analystRating = this.analystRatingRepository.create({
      ...createAnalystRatingDto,
      stockId,
      publishedAt: new Date(createAnalystRatingDto.publishedAt),
    });

    const savedRating = await this.analystRatingRepository.save(analystRating);

    return {
      success: true,
      data: {
        id: savedRating.id,
        stockId: savedRating.stockId,
        analystName: savedRating.analystName,
        firmName: savedRating.firmName,
        rating: savedRating.rating,
        targetPrice: savedRating.targetPrice,
        currentPrice: savedRating.currentPrice,
        recommendation: savedRating.recommendation,
        analysis: savedRating.analysis,
        reportUrl: savedRating.reportUrl,
        publishedAt: savedRating.publishedAt,
        isActive: savedRating.isActive,
        isRedFlag: savedRating.isRedFlag,
        redFlagReason: savedRating.redFlagReason,
        createdAt: savedRating.createdAt,
      },
    };
  }

  async getAnalystRatings(stockId: string, query: GetAnalystRatingDto) {
    await this.validateStockExists(stockId);

    const { search, rating, isRedFlag, analystName, firmName, startDate, endDate, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.analystRatingRepository
      .createQueryBuilder('rating')
      .where('rating.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere(
        '(rating.analystName ILIKE :search OR rating.firmName ILIKE :search OR rating.recommendation ILIKE :search OR rating.analysis ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (rating) {
      queryBuilder.andWhere('rating.rating = :rating', { rating });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('rating.isRedFlag = :isRedFlag', { isRedFlag });
    }

    if (analystName) {
      queryBuilder.andWhere('rating.analystName ILIKE :analystName', { analystName: `%${analystName}%` });
    }

    if (firmName) {
      queryBuilder.andWhere('rating.firmName ILIKE :firmName', { firmName: `%${firmName}%` });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('rating.publishedAt BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    queryBuilder
      .orderBy('rating.publishedAt', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [ratings, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(ratings, total, pageNum, limitNum),
    };
  }

  async updateAnalystRating(stockId: string, ratingId: string, updateAnalystRatingDto: UpdateAnalystRatingDto) {
    await this.validateStockExists(stockId);

    const rating = await this.analystRatingRepository.findOne({
      where: { id: ratingId, stockId },
    });

    if (!rating) {
      throw new NotFoundException('Analyst rating not found');
    }

    const updateData: any = { ...updateAnalystRatingDto };
    if (updateAnalystRatingDto.publishedAt) {
      updateData.publishedAt = new Date(updateAnalystRatingDto.publishedAt);
    }

    await this.analystRatingRepository.update(ratingId, updateData);
    const updatedRating = await this.analystRatingRepository.findOne({ where: { id: ratingId } });

    return {
      success: true,
      data: updatedRating,
    };
  }

  async deleteAnalystRating(stockId: string, ratingId: string) {
    await this.validateStockExists(stockId);

    const rating = await this.analystRatingRepository.findOne({
      where: { id: ratingId, stockId },
    });

    if (!rating) {
      throw new NotFoundException('Analyst rating not found');
    }

    await this.analystRatingRepository.delete(ratingId);

    return {
      success: true,
      message: 'Analyst rating deleted successfully',
    };
  }

  // ==================== STOCK FINANCIALS ====================
  async createStockFinancials(stockId: string, createStockFinancialsDto: CreateStockFinancialsDto) {
    await this.validateStockExists(stockId);

    const stockFinancials = this.stockFinancialsRepository.create({
      ...createStockFinancialsDto,
      stockId,
    });

    const savedFinancials = await this.stockFinancialsRepository.save(stockFinancials);

    return {
      success: true,
      data: savedFinancials,
    };
  }

  async getStockFinancials(stockId: string, query: GetStockFinancialsDto) {
    await this.validateStockExists(stockId);

    const { period, periodType, isRedFlag, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockFinancialsRepository
      .createQueryBuilder('financials')
      .where('financials.stockId = :stockId', { stockId });

    if (period) {
      queryBuilder.andWhere('financials.period ILIKE :period', { period: `%${period}%` });
    }

    if (periodType) {
      queryBuilder.andWhere('financials.periodType = :periodType', { periodType });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('financials.isRedFlag = :isRedFlag', { isRedFlag });
    }

    queryBuilder
      .orderBy('financials.period', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [financials, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(financials, total, pageNum, limitNum),
    };
  }

  async updateStockFinancials(stockId: string, financialId: string, updateStockFinancialsDto: UpdateStockFinancialsDto) {
    await this.validateStockExists(stockId);

    const financials = await this.stockFinancialsRepository.findOne({
      where: { id: financialId, stockId },
    });

    if (!financials) {
      throw new NotFoundException('Financial report not found');
    }

    await this.stockFinancialsRepository.update(financialId, updateStockFinancialsDto);
    const updatedFinancials = await this.stockFinancialsRepository.findOne({ where: { id: financialId } });

    return {
      success: true,
      data: updatedFinancials,
    };
  }

  async deleteStockFinancials(stockId: string, financialId: string) {
    await this.validateStockExists(stockId);

    const financials = await this.stockFinancialsRepository.findOne({
      where: { id: financialId, stockId },
    });

    if (!financials) {
      throw new NotFoundException('Financial report not found');
    }

    await this.stockFinancialsRepository.delete(financialId);

    return {
      success: true,
      message: 'Financial report deleted successfully',
    };
  }

  // ==================== STOCK LEADERSHIP ====================
  async createStockLeadership(stockId: string, createStockLeadershipDto: CreateStockLeadershipDto) {
    await this.validateStockExists(stockId);

    const stockLeadership = this.stockLeadershipRepository.create({
      ...createStockLeadershipDto,
      stockId,
    });

    const savedLeadership = await this.stockLeadershipRepository.save(stockLeadership);

    return {
      success: true,
      data: savedLeadership,
    };
  }

  async getStockLeadership(stockId: string, query: GetStockLeadershipDto) {
    await this.validateStockExists(stockId);

    const { search, position, isRedFlag, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockLeadershipRepository
      .createQueryBuilder('leadership')
      .where('leadership.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere(
        '(leadership.name ILIKE :search OR leadership.position ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (position) {
      queryBuilder.andWhere('leadership.position ILIKE :position', { position: `%${position}%` });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('leadership.isRedFlag = :isRedFlag', { isRedFlag });
    }

    queryBuilder
      .orderBy('leadership.position', 'ASC')
      .skip(skip)
      .take(limitNum);

    const [leadership, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(leadership, total, pageNum, limitNum),
    };
  }

  async updateStockLeadership(stockId: string, leadershipId: string, updateStockLeadershipDto: UpdateStockLeadershipDto) {
    await this.validateStockExists(stockId);

    const leadership = await this.stockLeadershipRepository.findOne({
      where: { id: leadershipId, stockId },
    });

    if (!leadership) {
      throw new NotFoundException('Leadership information not found');
    }

    await this.stockLeadershipRepository.update(leadershipId, updateStockLeadershipDto);
    const updatedLeadership = await this.stockLeadershipRepository.findOne({ where: { id: leadershipId } });

    return {
      success: true,
      data: updatedLeadership,
    };
  }

  async deleteStockLeadership(stockId: string, leadershipId: string) {
    await this.validateStockExists(stockId);

    const leadership = await this.stockLeadershipRepository.findOne({
      where: { id: leadershipId, stockId },
    });

    if (!leadership) {
      throw new NotFoundException('Leadership information not found');
    }

    await this.stockLeadershipRepository.delete(leadershipId);

    return {
      success: true,
      message: 'Leadership information deleted successfully',
    };
  }

  // ==================== STOCK SHAREHOLDERS ====================
  async createStockShareholders(stockId: string, createStockShareholdersDto: CreateStockShareholdersDto) {
    await this.validateStockExists(stockId);

    const stockShareholders = this.stockShareholdersRepository.create({
      ...createStockShareholdersDto,
      stockId,
    });

    const savedShareholders = await this.stockShareholdersRepository.save(stockShareholders);

    return {
      success: true,
      data: savedShareholders,
    };
  }

  async getStockShareholders(stockId: string, query: GetStockShareholdersDto) {
    await this.validateStockExists(stockId);

    const { search, type, isRedFlag, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockShareholdersRepository
      .createQueryBuilder('shareholders')
      .where('shareholders.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere('shareholders.name ILIKE :search', { search: `%${search}%` });
    }

    if (type) {
      queryBuilder.andWhere('shareholders.type = :type', { type });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('shareholders.isRedFlag = :isRedFlag', { isRedFlag });
    }

    queryBuilder
      .orderBy('shareholders.rank', 'ASC')
      .addOrderBy('shareholders.percentage', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [shareholders, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(shareholders, total, pageNum, limitNum),
    };
  }

  async updateStockShareholders(stockId: string, shareholderId: string, updateStockShareholdersDto: UpdateStockShareholdersDto) {
    await this.validateStockExists(stockId);

    const shareholders = await this.stockShareholdersRepository.findOne({
      where: { id: shareholderId, stockId },
    });

    if (!shareholders) {
      throw new NotFoundException('Shareholder information not found');
    }

    await this.stockShareholdersRepository.update(shareholderId, updateStockShareholdersDto);
    const updatedShareholders = await this.stockShareholdersRepository.findOne({ where: { id: shareholderId } });

    return {
      success: true,
      data: updatedShareholders,
    };
  }

  async deleteStockShareholders(stockId: string, shareholderId: string) {
    await this.validateStockExists(stockId);

    const shareholders = await this.stockShareholdersRepository.findOne({
      where: { id: shareholderId, stockId },
    });

    if (!shareholders) {
      throw new NotFoundException('Shareholder information not found');
    }

    await this.stockShareholdersRepository.delete(shareholderId);

    return {
      success: true,
      message: 'Shareholder information deleted successfully',
    };
  }

  // ==================== STOCK INSIDER TRADING ====================
  async createStockInsiderTrading(stockId: string, createStockInsiderTradingDto: CreateStockInsiderTradingDto) {
    await this.validateStockExists(stockId);

    const stockInsiderTrading = this.stockInsiderTradingRepository.create({
      ...createStockInsiderTradingDto,
      stockId,
      tradingDate: createStockInsiderTradingDto.tradingDate ? new Date(createStockInsiderTradingDto.tradingDate) : undefined,
    });

    const savedInsiderTrading = await this.stockInsiderTradingRepository.save(stockInsiderTrading);

    return {
      success: true,
      data: savedInsiderTrading,
    };
  }

  async getStockInsiderTrading(stockId: string, query: GetStockInsiderTradingDto) {
    await this.validateStockExists(stockId);

    const { search, action, isRedFlag, startDate, endDate, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockInsiderTradingRepository
      .createQueryBuilder('insiderTrading')
      .where('insiderTrading.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere(
        '(insiderTrading.name ILIKE :search OR insiderTrading.position ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (action) {
      queryBuilder.andWhere('insiderTrading.action = :action', { action });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('insiderTrading.isRedFlag = :isRedFlag', { isRedFlag });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('insiderTrading.tradingDate BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    queryBuilder
      .orderBy('insiderTrading.tradingDate', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [insiderTrading, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(insiderTrading, total, pageNum, limitNum),
    };
  }

  async updateStockInsiderTrading(stockId: string, tradingId: string, updateStockInsiderTradingDto: UpdateStockInsiderTradingDto) {
    await this.validateStockExists(stockId);

    const insiderTrading = await this.stockInsiderTradingRepository.findOne({
      where: { id: tradingId, stockId },
    });

    if (!insiderTrading) {
      throw new NotFoundException('Insider trading not found');
    }

    const updateData: any = { ...updateStockInsiderTradingDto };
    if (updateStockInsiderTradingDto.tradingDate) {
      updateData.tradingDate = new Date(updateStockInsiderTradingDto.tradingDate);
    }

    await this.stockInsiderTradingRepository.update(tradingId, updateData);
    const updatedInsiderTrading = await this.stockInsiderTradingRepository.findOne({ where: { id: tradingId } });

    return {
      success: true,
      data: updatedInsiderTrading,
    };
  }

  async deleteStockInsiderTrading(stockId: string, tradingId: string) {
    await this.validateStockExists(stockId);

    const insiderTrading = await this.stockInsiderTradingRepository.findOne({
      where: { id: tradingId, stockId },
    });

    if (!insiderTrading) {
      throw new NotFoundException('Insider trading not found');
    }

    await this.stockInsiderTradingRepository.delete(tradingId);

    return {
      success: true,
      message: 'Insider trading deleted successfully',
    };
  }

  // ==================== STOCK COMPANY HISTORY ====================
  async createStockCompanyHistory(stockId: string, createStockCompanyHistoryDto: CreateStockCompanyHistoryDto) {
    await this.validateStockExists(stockId);

    const stockCompanyHistory = this.stockCompanyHistoryRepository.create({
      stockId,
      year: createStockCompanyHistoryDto.year,
      eventTitle: createStockCompanyHistoryDto.eventTitle,
      eventDescription: createStockCompanyHistoryDto.eventDescription,
      eventType: createStockCompanyHistoryDto.eventType as EventType,
      isRedFlag: createStockCompanyHistoryDto.isRedFlag,
      redFlagReason: createStockCompanyHistoryDto.redFlagReason,
    });

    const savedHistory = await this.stockCompanyHistoryRepository.save(stockCompanyHistory);

    return {
      success: true,
      data: savedHistory,
    };
  }

  async getStockCompanyHistory(stockId: string, query: GetStockCompanyHistoryDto) {
    await this.validateStockExists(stockId);

    const { search, eventType, isRedFlag, startYear, endYear, page = '1', limit = '10' } = query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.stockCompanyHistoryRepository
      .createQueryBuilder('history')
      .where('history.stockId = :stockId', { stockId });

    if (search) {
      queryBuilder.andWhere(
        '(history.eventTitle ILIKE :search OR history.eventDescription ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (eventType) {
      queryBuilder.andWhere('history.eventType = :eventType', { eventType });
    }

    if (isRedFlag !== undefined) {
      queryBuilder.andWhere('history.isRedFlag = :isRedFlag', { isRedFlag });
    }

    if (startYear && endYear) {
      queryBuilder.andWhere('history.year BETWEEN :startYear AND :endYear', {
        startYear,
        endYear,
      });
    }

    queryBuilder
      .orderBy('history.year', 'DESC')
      .skip(skip)
      .take(limitNum);

    const [history, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      ...this.buildPaginationResponse(history, total, pageNum, limitNum),
    };
  }

  async updateStockCompanyHistory(stockId: string, historyId: string, updateStockCompanyHistoryDto: UpdateStockCompanyHistoryDto) {
    await this.validateStockExists(stockId);

    const history = await this.stockCompanyHistoryRepository.findOne({
      where: { id: historyId, stockId },
    });

    if (!history) {
      throw new NotFoundException('Company history not found');
    }

    const updateData: any = { ...updateStockCompanyHistoryDto };
    if (updateStockCompanyHistoryDto.eventType) {
      updateData.eventType = updateStockCompanyHistoryDto.eventType as EventType;
    }

    await this.stockCompanyHistoryRepository.update(historyId, updateData);
    const updatedHistory = await this.stockCompanyHistoryRepository.findOne({ where: { id: historyId } });

    return {
      success: true,
      data: updatedHistory,
    };
  }

  async deleteStockCompanyHistory(stockId: string, historyId: string) {
    await this.validateStockExists(stockId);

    const history = await this.stockCompanyHistoryRepository.findOne({
      where: { id: historyId, stockId },
    });

    if (!history) {
      throw new NotFoundException('Company history not found');
    }

    await this.stockCompanyHistoryRepository.delete(historyId);

    return {
      success: true,
      message: 'Company history deleted successfully',
    };
  }

  // ==================== STOCK CONFIGURATION OVERVIEW ====================
  async getStockConfiguration(stockId: string) {
    const stock = await this.validateStockExists(stockId);

    // Get counts for each configuration type
    const [
      newsCount,
      analystRatingsCount,
      financialsCount,
      leadershipCount,
      shareholdersCount,
      insiderTradingCount,
      companyHistoryCount,
    ] = await Promise.all([
      this.stockNewsRepository.count({ where: { stockId } }),
      this.analystRatingRepository.count({ where: { stockId } }),
      this.stockFinancialsRepository.count({ where: { stockId } }),
      this.stockLeadershipRepository.count({ where: { stockId } }),
      this.stockShareholdersRepository.count({ where: { stockId } }),
      this.stockInsiderTradingRepository.count({ where: { stockId } }),
      this.stockCompanyHistoryRepository.count({ where: { stockId } }),
    ]);

    // Get red flag counts
    const [
      redFlagNewsCount,
      redFlagAnalystRatingsCount,
      redFlagFinancialsCount,
      redFlagLeadershipCount,
      redFlagShareholdersCount,
      redFlagInsiderTradingCount,
      redFlagCompanyHistoryCount,
    ] = await Promise.all([
      this.stockNewsRepository.count({ where: { stockId, isRedFlag: true } }),
      this.analystRatingRepository.count({ where: { stockId, isRedFlag: true } }),
      this.stockFinancialsRepository.count({ where: { stockId, isRedFlag: true } }),
      this.stockLeadershipRepository.count({ where: { stockId, isRedFlag: true } }),
      this.stockShareholdersRepository.count({ where: { stockId, isRedFlag: true } }),
      this.stockInsiderTradingRepository.count({ where: { stockId, isRedFlag: true } }),
      this.stockCompanyHistoryRepository.count({ where: { stockId, isRedFlag: true } }),
    ]);

    return {
      success: true,
      data: {
        stock: {
          id: stock.id,
          symbol: stock.symbol,
          name: stock.name,
          currentPrice: stock.currentPrice,
          sector: stock.sector,
          industry: stock.industry,
        },
        configuration: {
          news: {
            total: newsCount,
            redFlags: redFlagNewsCount,
            positive: newsCount - redFlagNewsCount,
          },
          analystRatings: {
            total: analystRatingsCount,
            redFlags: redFlagAnalystRatingsCount,
            positive: analystRatingsCount - redFlagAnalystRatingsCount,
          },
          financials: {
            total: financialsCount,
            redFlags: redFlagFinancialsCount,
            positive: financialsCount - redFlagFinancialsCount,
          },
          leadership: {
            total: leadershipCount,
            redFlags: redFlagLeadershipCount,
            positive: leadershipCount - redFlagLeadershipCount,
          },
          shareholders: {
            total: shareholdersCount,
            redFlags: redFlagShareholdersCount,
            positive: shareholdersCount - redFlagShareholdersCount,
          },
          insiderTrading: {
            total: insiderTradingCount,
            redFlags: redFlagInsiderTradingCount,
            positive: insiderTradingCount - redFlagInsiderTradingCount,
          },
          companyHistory: {
            total: companyHistoryCount,
            redFlags: redFlagCompanyHistoryCount,
            positive: companyHistoryCount - redFlagCompanyHistoryCount,
          },
        },
        summary: {
          totalConfigurations: newsCount + analystRatingsCount + financialsCount + leadershipCount + shareholdersCount + insiderTradingCount + companyHistoryCount,
          totalRedFlags: redFlagNewsCount + redFlagAnalystRatingsCount + redFlagFinancialsCount + redFlagLeadershipCount + redFlagShareholdersCount + redFlagInsiderTradingCount + redFlagCompanyHistoryCount,
          totalPositive: (newsCount + analystRatingsCount + financialsCount + leadershipCount + shareholdersCount + insiderTradingCount + companyHistoryCount) - (redFlagNewsCount + redFlagAnalystRatingsCount + redFlagFinancialsCount + redFlagLeadershipCount + redFlagShareholdersCount + redFlagInsiderTradingCount + redFlagCompanyHistoryCount),
        },
      },
    };
  }
}
