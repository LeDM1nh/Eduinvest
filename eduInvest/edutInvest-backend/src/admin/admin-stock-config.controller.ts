import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AdminStockConfigService } from './admin-stock-config.service';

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

@Controller('api/admin/stocks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminStockConfigController {
  constructor(private readonly adminStockConfigService: AdminStockConfigService) {}

  // ==================== STOCK NEWS ====================
  @Post(':id/news')
  async createStockNews(
    @Param('id') stockId: string,
    @Body() createStockNewsDto: CreateStockNewsDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockNews(stockId, createStockNewsDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating stock news',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/news')
  async getStockNews(
    @Param('id') stockId: string,
    @Query() query: GetStockNewsDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockNews(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching news list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/news/:newsId')
  async updateStockNews(
    @Param('id') stockId: string,
    @Param('newsId') newsId: string,
    @Body() updateStockNewsDto: UpdateStockNewsDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockNews(stockId, newsId, updateStockNewsDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating news',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/news/:newsId')
  async deleteStockNews(
    @Param('id') stockId: string,
    @Param('newsId') newsId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockNews(stockId, newsId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting news',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== ANALYST RATINGS ====================
  @Post(':id/analyst-ratings')
  async createAnalystRating(
    @Param('id') stockId: string,
    @Body() createAnalystRatingDto: CreateAnalystRatingDto,
  ) {
    try {
      return await this.adminStockConfigService.createAnalystRating(stockId, createAnalystRatingDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating analyst rating',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/analyst-ratings')
  async getAnalystRatings(
    @Param('id') stockId: string,
    @Query() query: GetAnalystRatingDto,
  ) {
    try {
      return await this.adminStockConfigService.getAnalystRatings(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching analyst ratings list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/analyst-ratings/:ratingId')
  async updateAnalystRating(
    @Param('id') stockId: string,
    @Param('ratingId') ratingId: string,
    @Body() updateAnalystRatingDto: UpdateAnalystRatingDto,
  ) {
    try {
      return await this.adminStockConfigService.updateAnalystRating(stockId, ratingId, updateAnalystRatingDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating analyst rating',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/analyst-ratings/:ratingId')
  async deleteAnalystRating(
    @Param('id') stockId: string,
    @Param('ratingId') ratingId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteAnalystRating(stockId, ratingId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting analyst rating',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK FINANCIALS ====================
  @Post(':id/financials')
  async createStockFinancials(
    @Param('id') stockId: string,
    @Body() createStockFinancialsDto: CreateStockFinancialsDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockFinancials(stockId, createStockFinancialsDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating financial report',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/financials')
  async getStockFinancials(
    @Param('id') stockId: string,
    @Query() query: GetStockFinancialsDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockFinancials(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching financial reports list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/financials/:financialId')
  async updateStockFinancials(
    @Param('id') stockId: string,
    @Param('financialId') financialId: string,
    @Body() updateStockFinancialsDto: UpdateStockFinancialsDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockFinancials(stockId, financialId, updateStockFinancialsDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating financial report',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/financials/:financialId')
  async deleteStockFinancials(
    @Param('id') stockId: string,
    @Param('financialId') financialId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockFinancials(stockId, financialId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting financial report',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK LEADERSHIP ====================
  @Post(':id/leadership')
  async createStockLeadership(
    @Param('id') stockId: string,
    @Body() createStockLeadershipDto: CreateStockLeadershipDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockLeadership(stockId, createStockLeadershipDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating leadership information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/leadership')
  async getStockLeadership(
    @Param('id') stockId: string,
    @Query() query: GetStockLeadershipDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockLeadership(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching leadership list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/leadership/:leadershipId')
  async updateStockLeadership(
    @Param('id') stockId: string,
    @Param('leadershipId') leadershipId: string,
    @Body() updateStockLeadershipDto: UpdateStockLeadershipDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockLeadership(stockId, leadershipId, updateStockLeadershipDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating leadership information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/leadership/:leadershipId')
  async deleteStockLeadership(
    @Param('id') stockId: string,
    @Param('leadershipId') leadershipId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockLeadership(stockId, leadershipId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting leadership information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK SHAREHOLDERS ====================
  @Post(':id/shareholders')
  async createStockShareholders(
    @Param('id') stockId: string,
    @Body() createStockShareholdersDto: CreateStockShareholdersDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockShareholders(stockId, createStockShareholdersDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating shareholder information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/shareholders')
  async getStockShareholders(
    @Param('id') stockId: string,
    @Query() query: GetStockShareholdersDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockShareholders(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching shareholders list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/shareholders/:shareholderId')
  async updateStockShareholders(
    @Param('id') stockId: string,
    @Param('shareholderId') shareholderId: string,
    @Body() updateStockShareholdersDto: UpdateStockShareholdersDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockShareholders(stockId, shareholderId, updateStockShareholdersDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating shareholder information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/shareholders/:shareholderId')
  async deleteStockShareholders(
    @Param('id') stockId: string,
    @Param('shareholderId') shareholderId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockShareholders(stockId, shareholderId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting shareholder information',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK INSIDER TRADING ====================
  @Post(':id/insider-trading')
  async createStockInsiderTrading(
    @Param('id') stockId: string,
    @Body() createStockInsiderTradingDto: CreateStockInsiderTradingDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockInsiderTrading(stockId, createStockInsiderTradingDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating insider trading',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/insider-trading')
  async getStockInsiderTrading(
    @Param('id') stockId: string,
    @Query() query: GetStockInsiderTradingDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockInsiderTrading(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching insider trading list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/insider-trading/:tradingId')
  async updateStockInsiderTrading(
    @Param('id') stockId: string,
    @Param('tradingId') tradingId: string,
    @Body() updateStockInsiderTradingDto: UpdateStockInsiderTradingDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockInsiderTrading(stockId, tradingId, updateStockInsiderTradingDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating insider trading',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/insider-trading/:tradingId')
  async deleteStockInsiderTrading(
    @Param('id') stockId: string,
    @Param('tradingId') tradingId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockInsiderTrading(stockId, tradingId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting insider trading',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK COMPANY HISTORY ====================
  @Post(':id/company-history')
  async createStockCompanyHistory(
    @Param('id') stockId: string,
    @Body() createStockCompanyHistoryDto: CreateStockCompanyHistoryDto,
  ) {
    try {
      return await this.adminStockConfigService.createStockCompanyHistory(stockId, createStockCompanyHistoryDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error creating company history',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/company-history')
  async getStockCompanyHistory(
    @Param('id') stockId: string,
    @Query() query: GetStockCompanyHistoryDto,
  ) {
    try {
      return await this.adminStockConfigService.getStockCompanyHistory(stockId, query);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error fetching company history list',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/company-history/:historyId')
  async updateStockCompanyHistory(
    @Param('id') stockId: string,
    @Param('historyId') historyId: string,
    @Body() updateStockCompanyHistoryDto: UpdateStockCompanyHistoryDto,
  ) {
    try {
      return await this.adminStockConfigService.updateStockCompanyHistory(stockId, historyId, updateStockCompanyHistoryDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error updating company history',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/company-history/:historyId')
  async deleteStockCompanyHistory(
    @Param('id') stockId: string,
    @Param('historyId') historyId: string,
  ) {
    try {
      return await this.adminStockConfigService.deleteStockCompanyHistory(stockId, historyId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Error deleting company history',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== STOCK CONFIGURATION OVERVIEW ====================
  @Get(':id/configuration')
  async getStockConfiguration(@Param('id') stockId: string) {
    try {
      return await this.adminStockConfigService.getStockConfiguration(stockId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Lỗi khi lấy cấu hình cổ phiếu',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
