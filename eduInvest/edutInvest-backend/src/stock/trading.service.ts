import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { UserBalance } from './entities/user-balance.entity';
import { Stock } from './entities/stock.entity';
import { User } from '../user/entities/user.entity';
import { BuyStockDto } from './dto/buy-stock.dto';
import { SellStockDto } from './dto/sell-stock.dto';
import { PortfolioService } from './portfolio.service';
import { LearningRecord, LearningRecordType } from './entities/learning-record.entity';
import { StockFinancials } from './entities/stock-financials.entity';
import { StockNews } from './entities/stock-news.entity';
import { AnalystRating } from './entities/analyst-rating.entity';
import { StockLeadership } from './entities/stock-leadership.entity';
import { StockShareholders } from './entities/stock-shareholders.entity';
import { StockInsiderTrading } from './entities/stock-insider-trading.entity';

@Injectable()
export class TradingService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(LearningRecord)
    private learningRecordRepository: Repository<LearningRecord>,
    @InjectRepository(StockFinancials)
    private stockFinancialsRepository: Repository<StockFinancials>,
    @InjectRepository(StockNews)
    private stockNewsRepository: Repository<StockNews>,
    @InjectRepository(AnalystRating)
    private analystRatingRepository: Repository<AnalystRating>,
    @InjectRepository(StockLeadership)
    private stockLeadershipRepository: Repository<StockLeadership>,
    @InjectRepository(StockShareholders)
    private stockShareholdersRepository: Repository<StockShareholders>,
    @InjectRepository(StockInsiderTrading)
    private stockInsiderTradingRepository: Repository<StockInsiderTrading>,
    private portfolioService: PortfolioService,
  ) {}

  async buyStock(userId: string, buyDto: BuyStockDto) {
    const { stockId, quantity, price, orderType } = buyDto;

    // Find stock
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    // Determine price
    const transactionPrice = orderType === 'market' ? parseFloat(stock.currentPrice.toString()) : price;
    
    if (!transactionPrice || transactionPrice <= 0) {
      throw new BadRequestException('Invalid price');
    }

    // Calculate amounts
    const totalAmount = quantity * transactionPrice;
    const tradingFee = this.calculateTradingFee(totalAmount);
    const netAmount = totalAmount + tradingFee;

    // Check user balance
    const userBalance = await this.getOrCreateUserBalance(userId);
    if (parseFloat(userBalance.cashBalance.toString()) < netAmount) {
      throw new BadRequestException('Insufficient balance');
    }

    // Create transaction
    const transaction = this.transactionRepository.create({
      userId,
      stockId: stock.id,
      transactionType: TransactionType.BUY,
      quantity,
      price: transactionPrice,
      totalAmount,
      tradingFee,
      netAmount,
      transactionDate: new Date(),
    });

    const savedTransaction = await this.transactionRepository.save(transaction);

    // Update user balance
    await this.updateUserBalance(userId, -netAmount);

    // Update portfolio
    await this.portfolioService.updatePortfolioAfterTransaction(
      userId,
      stock.id,
      quantity,
      transactionPrice,
      'buy'
    );

    // Check for Red Flags and create learning records
    await this.checkRedFlagsAndCreateLearningRecords(
      userId,
      stock.id,
      savedTransaction.id,
      quantity,
      transactionPrice,
      totalAmount
    );

    return {
      transactionId: savedTransaction.id,
      stockId: stock.id,
      stockSymbol: stock.symbol,
      quantity,
      price: transactionPrice,
      totalAmount,
      tradingFee,
      netAmount,
      status: 'completed',
      message: 'Buy order executed successfully',
    };
  }

  async sellStock(userId: string, sellDto: SellStockDto) {
    const { stockId, quantity, price, orderType } = sellDto;

    // Find stock
    const stock = await this.stockRepository.findOne({
      where: { id: stockId, isActive: true },
    });

    if (!stock) {
      throw new NotFoundException(`Stock with ID ${stockId} not found`);
    }

    // Determine price
    const transactionPrice = orderType === 'market' ? parseFloat(stock.currentPrice.toString()) : price;
    
    if (!transactionPrice || transactionPrice <= 0) {
      throw new BadRequestException('Invalid price');
    }

    // Check if user has enough stocks to sell
    const userPortfolio = await this.portfolioService['portfolioRepository'].findOne({
      where: { userId, stockId: stock.id },
    });

    if (!userPortfolio || userPortfolio.quantity < quantity) {
      throw new BadRequestException('Insufficient stock quantity');
    }

    // Calculate amounts
    const totalAmount = quantity * transactionPrice;
    const tradingFee = this.calculateTradingFee(totalAmount);
    const netAmount = totalAmount - tradingFee;

    // Create transaction
    const transaction = this.transactionRepository.create({
      userId,
      stockId: stock.id,
      transactionType: TransactionType.SELL,
      quantity,
      price: transactionPrice,
      totalAmount,
      tradingFee,
      netAmount,
      transactionDate: new Date(),
    });

    const savedTransaction = await this.transactionRepository.save(transaction);

    // Update user balance
    await this.updateUserBalance(userId, netAmount);

    // Update portfolio
    await this.portfolioService.updatePortfolioAfterTransaction(
      userId,
      stock.id,
      quantity,
      transactionPrice,
      'sell'
    );

    return {
      transactionId: savedTransaction.id,
      stockId: stock.id,
      stockSymbol: stock.symbol,
      quantity,
      price: transactionPrice,
      totalAmount,
      tradingFee,
      netAmount,
      status: 'completed',
      message: 'Sell order executed successfully',
    };
  }

  async getTradingHistory(userId: string, query: any) {
    const { page, limit, type, stockSymbol, from, to } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.stock', 'stock')
      .where('transaction.userId = :userId', { userId })
      .orderBy('transaction.transactionDate', 'DESC');

    if (type) {
      queryBuilder.andWhere('transaction.transactionType = :type', { type });
    }

    if (stockSymbol) {
      queryBuilder.andWhere('stock.symbol = :stockSymbol', { stockSymbol });
    }

    if (from) {
      queryBuilder.andWhere('transaction.transactionDate >= :from', { from });
    }

    if (to) {
      queryBuilder.andWhere('transaction.transactionDate <= :to', { to });
    }

    queryBuilder.skip(skip).take(limit);

    const [transactions, total] = await queryBuilder.getManyAndCount();

    return {
      data: transactions.map(transaction => ({
        id: transaction.id,
        stockId: transaction.stock.id,
        stockSymbol: transaction.stock.symbol,
        stockName: transaction.stock.name,
        transactionType: transaction.transactionType,
        quantity: transaction.quantity,
        price: parseFloat(transaction.price.toString()),
        totalAmount: parseFloat(transaction.totalAmount.toString()),
        tradingFee: parseFloat(transaction.tradingFee.toString()),
        netAmount: parseFloat(transaction.netAmount.toString()),
        transactionDate: transaction.transactionDate.toISOString(),
        status: transaction.status,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private calculateTradingFee(totalAmount: number): number {
    const feeRate = 0.0015; // 0.15%
    const fee = totalAmount * feeRate;
    const minFee = 5000;
    const maxFee = 500000;
    
    return Math.max(minFee, Math.min(maxFee, fee));
  }

  private async getOrCreateUserBalance(userId: string): Promise<UserBalance> {
    let balance = await this.balanceRepository.findOne({
      where: { userId },
    });

    if (!balance) {
      balance = this.balanceRepository.create({
        userId,
        cashBalance: 50000000, // 50M VND initial balance
        totalAssets: 50000000,
        initialCapital: 50000000,
        totalProfit: 0,
        profitPercent: 0,
      });
      balance = await this.balanceRepository.save(balance);
    }

    return balance;
  }

  private async updateUserBalance(userId: string, amountChange: number): Promise<void> {
    const balance = await this.getOrCreateUserBalance(userId);
    
    const newCashBalance = parseFloat(balance.cashBalance.toString()) + amountChange;
    const newTotalAssets = parseFloat(balance.totalAssets.toString()) + amountChange;
    const totalProfit = newTotalAssets - parseFloat(balance.initialCapital.toString());
    const profitPercent = (totalProfit / parseFloat(balance.initialCapital.toString())) * 100;

    await this.balanceRepository.update(
      { userId },
      {
        cashBalance: newCashBalance,
        totalAssets: newTotalAssets,
        totalProfit,
        profitPercent,
      }
    );
  }

  /**
   * Check for Red Flags and create learning records
   */
  private async checkRedFlagsAndCreateLearningRecords(
    userId: string,
    stockId: string,
    transactionId: string,
    quantity: number,
    price: number,
    totalAmount: number
  ) {
    const learningRecords: Partial<LearningRecord>[] = [];

    // 1. Check Financial Red Flags
    const financialRedFlags = await this.stockFinancialsRepository.find({
      where: { stockId, isRedFlag: true },
      order: { createdAt: 'DESC' },
      take: 5
    });

    for (const financial of financialRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.FINANCIAL_RED_FLAG,
        title: `Cảnh báo tài chính: ${financial.period}`,
        description: `Báo cáo tài chính ${financial.period} có dấu hiệu bất thường`,
        redFlagCategory: 'financial',
        redFlagReason: financial.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // 2. Check News Red Flags
    const newsRedFlags = await this.stockNewsRepository.find({
      where: { stockId, isRedFlag: true, isActive: true },
      order: { publishedAt: 'DESC' },
      take: 5
    });

    for (const news of newsRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.NEWS_RED_FLAG,
        title: `Tin tức cảnh báo: ${news.title}`,
        description: news.summary || news.content?.substring(0, 200) + '...',
        redFlagCategory: 'news',
        redFlagReason: news.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // 3. Check Analyst Rating Red Flags
    const analystRedFlags = await this.analystRatingRepository.find({
      where: { stockId, isRedFlag: true, isActive: true },
      order: { publishedAt: 'DESC' },
      take: 5
    });

    for (const rating of analystRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.ANALYST_RED_FLAG,
        title: `Đánh giá cảnh báo từ ${rating.analystName}`,
        description: rating.analysis || `Nhà phân tích ${rating.analystName} đưa ra cảnh báo về ${rating.firmName}`,
        redFlagCategory: 'analyst',
        redFlagReason: rating.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // 4. Check Leadership Red Flags
    const leadershipRedFlags = await this.stockLeadershipRepository.find({
      where: { stockId, isRedFlag: true },
      take: 5
    });

    for (const leader of leadershipRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.LEADERSHIP_RED_FLAG,
        title: `Cảnh báo ban lãnh đạo: ${leader.position}`,
        description: `${leader.name} - ${leader.position} có dấu hiệu bất thường`,
        redFlagCategory: 'leadership',
        redFlagReason: leader.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // 5. Check Shareholder Red Flags
    const shareholderRedFlags = await this.stockShareholdersRepository.find({
      where: { stockId, isRedFlag: true },
      take: 5
    });

    for (const shareholder of shareholderRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.SHAREHOLDER_RED_FLAG,
        title: `Cảnh báo cổ đông: ${shareholder.name}`,
        description: `Cổ đông ${shareholder.name} có hoạt động bất thường`,
        redFlagCategory: 'shareholder',
        redFlagReason: shareholder.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // 6. Check Insider Trading Red Flags
    const insiderRedFlags = await this.stockInsiderTradingRepository.find({
      where: { stockId, isRedFlag: true },
      order: { tradingDate: 'DESC' },
      take: 5
    });

    for (const insider of insiderRedFlags) {
      learningRecords.push({
        userId,
        stockId,
        transactionId,
        type: LearningRecordType.INSIDER_TRADING_RED_FLAG,
        title: `Giao dịch nội bộ cảnh báo: ${insider.name}`,
        description: `${insider.name} - ${insider.position} có giao dịch bất thường`,
        redFlagCategory: 'insider_trading',
        redFlagReason: insider.redFlagReason,
        stockPriceAtTime: price,
        quantityPurchased: quantity,
        totalInvestment: totalAmount,
      });
    }

    // Save all learning records
    if (learningRecords.length > 0) {
      await this.learningRecordRepository.save(learningRecords);
      console.log(`Created ${learningRecords.length} learning records for user ${userId}`);
    }
  }
}
