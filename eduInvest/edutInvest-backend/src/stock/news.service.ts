import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockNews } from './entities/stock-news.entity';
import { Stock } from './entities/stock.entity';
import { GetStockNewsDto } from './dto/get-stock-news.dto';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(StockNews)
    private newsRepository: Repository<StockNews>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getStockNews(stockId: string, query: GetStockNewsDto) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    const { limit, offset, sentiment, source } = query;
    
    const queryBuilder = this.newsRepository
      .createQueryBuilder('news')
      .where('news.stockId = :stockId', { stockId: stock.id })
      .andWhere('news.isActive = :isActive', { isActive: true })
      .orderBy('news.publishedAt', 'DESC');

    if (sentiment) {
      queryBuilder.andWhere('news.sentiment = :sentiment', { sentiment });
    }

    if (source) {
      queryBuilder.andWhere('news.source ILIKE :source', { source: `%${source}%` });
    }

    queryBuilder.skip(offset).take(limit);

    const [news, total] = await queryBuilder.getManyAndCount();

    return {
      data: news.map(item => ({
        id: item.id,
        title: item.title,
        content: item.content,
        summary: item.summary,
        source: item.source,
        url: item.url,
        imageUrl: item.imageUrl,
        sentiment: item.sentiment,
        sentimentScore: item.sentimentScore ? parseFloat(item.sentimentScore.toString()) : null,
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
