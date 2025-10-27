import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalystRating } from './entities/analyst-rating.entity';
import { Stock } from './entities/stock.entity';
import { GetAnalystRatingsDto } from './dto/get-analyst-ratings.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(AnalystRating)
    private ratingsRepository: Repository<AnalystRating>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getStockRatings(stockId: string, query: GetAnalystRatingsDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { limit, offset, rating, analystName } = query;
    
    const queryBuilder = this.ratingsRepository
      .createQueryBuilder('rating')
      .where('rating.stockId = :stockId', { stockId: stock.id })
      .andWhere('rating.isActive = :isActive', { isActive: true })
      .orderBy('rating.publishedAt', 'DESC');

    if (rating) {
      queryBuilder.andWhere('rating.rating = :rating', { rating });
    }

    if (analystName) {
      queryBuilder.andWhere('rating.analystName ILIKE :analystName', { 
        analystName: `%${analystName}%` 
      });
    }

    queryBuilder.skip(offset).take(limit);

    const [ratings, total] = await queryBuilder.getManyAndCount();

    return {
      data: ratings.map(item => ({
        id: item.id,
        analystName: item.analystName,
        firmName: item.firmName,
        rating: item.rating,
        targetPrice: item.targetPrice ? parseFloat(item.targetPrice.toString()) : null,
        currentPrice: item.currentPrice ? parseFloat(item.currentPrice.toString()) : null,
        recommendation: item.recommendation,
        analysis: item.analysis,
        reportUrl: item.reportUrl,
        publishedAt: item.publishedAt.toISOString(),
        createdAt: item.createdAt.toISOString(),
      })),
      pagination: {
        limit,
        offset,
        total,
        hasMore: offset + limit < total,
      },
    };
  }
}
