import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole, UserStatus } from '../user/entities/user.entity';
import { UserBalance } from '../stock/entities/user-balance.entity';
import { Transaction } from '../stock/entities/transaction.entity';
import { Stock } from '../stock/entities/stock.entity';
import { GetStudentsDto, SortField, SortOrder } from './dto/get-students.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { UpdateStudentStatusDto } from './dto/update-student-status.dto';
import { GetAdminStocksDto, AdminSortField, AdminSortOrder } from './dto/get-admin-stocks.dto';
import { CreateStockDto } from './dto/create-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserBalance)
    private balanceRepository: Repository<UserBalance>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
  ) {}

  async getStudents(query: GetStudentsDto) {
    const { page, limit, search, status, sort, order } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.STUDENT });

    // Apply filters
    if (status) {
      queryBuilder.andWhere('user.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Apply sorting
    const sortField = this.getSortField(sort);
    queryBuilder.orderBy(`user.${sortField}`, order.toUpperCase() as 'ASC' | 'DESC');

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    const [students, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      data: {
        students: students.map(student => ({
          id: student.id,
          email: student.email,
          name: student.name,
          phone: student.phone,
          birthday: student.birthday?.toISOString().split('T')[0] || null,
          address: student.address,
          role: student.role,
          status: student.status,
          created_at: student.createdAt.toISOString(),
          updated_at: student.updatedAt.toISOString(),
        })),
        pagination: {
          page,
          limit,
          total,
          total_pages: Math.ceil(total / limit),
        },
      },
    };
  }

  async getStudentById(id: string) {
    const student = await this.userRepository.findOne({
      where: { id, role: UserRole.STUDENT },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Get statistics
    const balance = await this.balanceRepository.findOne({
      where: { userId: id },
    });

    const transactions = await this.transactionRepository.find({
      where: { userId: id },
    });

    const totalInvestments = transactions.length;
    const totalAmount = transactions.reduce((sum, t) => sum + parseFloat(t.totalAmount.toString()), 0);
    const currentBalance = balance ? parseFloat(balance.cashBalance.toString()) : 0;

    return {
      success: true,
      data: {
        id: student.id,
        email: student.email,
        name: student.name,
        phone: student.phone,
        birthday: student.birthday?.toISOString().split('T')[0] || null,
        address: student.address,
        role: student.role,
        status: student.status,
        created_at: student.createdAt.toISOString(),
        updated_at: student.updatedAt.toISOString(),
        statistics: {
          total_investments: totalInvestments,
          total_amount: totalAmount,
          current_balance: currentBalance,
          last_login: null, // Not implemented yet
        },
      },
    };
  }

  async createStudent(createStudentDto: CreateStudentDto) {
    const { email, name, phone, birthday, address, status } = createStudentDto;

    // Check if email already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // Generate random password
    const randomPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    // Create student
    const student = this.userRepository.create({
      email,
      name,
      phone,
      birthday: birthday ? new Date(birthday) : null,
      address,
      password: hashedPassword,
      role: UserRole.STUDENT,
      status: status || UserStatus.ACTIVE,
    });

    const savedStudent = await this.userRepository.save(student);

    // Create initial balance
    const balance = this.balanceRepository.create({
      userId: savedStudent.id,
      cashBalance: 0,
      totalAssets: 0,
      initialCapital: 0,
      totalProfit: 0,
      profitPercent: 0,
    });
    await this.balanceRepository.save(balance);

    return {
      success: true,
      data: {
        id: savedStudent.id,
        email: savedStudent.email,
        name: savedStudent.name,
        phone: savedStudent.phone,
        birthday: savedStudent.birthday?.toISOString().split('T')[0] || null,
        address: savedStudent.address,
        role: savedStudent.role,
        status: savedStudent.status,
        created_at: savedStudent.createdAt.toISOString(),
        updated_at: savedStudent.updatedAt.toISOString(),
      },
      message: 'Student added successfully',
    };
  }

  async updateStudent(id: string, updateStudentDto: UpdateStudentDto) {
    const student = await this.userRepository.findOne({
      where: { id, role: UserRole.STUDENT },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const { name, phone, birthday, address, status } = updateStudentDto;

    // Update fields
    if (name) student.name = name;
    if (phone) student.phone = phone;
    if (birthday) student.birthday = new Date(birthday);
    if (address !== undefined) student.address = address;
    if (status) student.status = status;

    const updatedStudent = await this.userRepository.save(student);

    return {
      success: true,
      data: {
        id: updatedStudent.id,
        email: updatedStudent.email,
        name: updatedStudent.name,
        phone: updatedStudent.phone,
        birthday: updatedStudent.birthday?.toISOString().split('T')[0] || null,
        address: updatedStudent.address,
        role: updatedStudent.role,
        status: updatedStudent.status,
        created_at: updatedStudent.createdAt.toISOString(),
        updated_at: updatedStudent.updatedAt.toISOString(),
      },
      message: 'Student information updated successfully',
    };
  }

  async deleteStudent(id: string) {
    const student = await this.userRepository.findOne({
      where: { id, role: UserRole.STUDENT },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Soft delete - change status to inactive
    student.status = UserStatus.INACTIVE;
    await this.userRepository.save(student);

    return {
      success: true,
      message: 'Student deleted successfully',
    };
  }

  async updateStudentStatus(id: string, updateStatusDto: UpdateStudentStatusDto) {
    const student = await this.userRepository.findOne({
      where: { id, role: UserRole.STUDENT },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    student.status = updateStatusDto.status;
    const updatedStudent = await this.userRepository.save(student);

    return {
      success: true,
      data: {
        id: updatedStudent.id,
        status: updatedStudent.status,
        updated_at: updatedStudent.updatedAt.toISOString(),
      },
      message: 'Student status updated successfully',
    };
  }

  async getStudentStatistics() {
    const totalStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT },
    });

    const activeStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT, status: UserStatus.ACTIVE },
    });

    const inactiveStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT, status: UserStatus.INACTIVE },
    });

    // Get new students this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newStudentsThisMonth = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.STUDENT })
      .andWhere('user.createdAt >= :startOfMonth', { startOfMonth })
      .getCount();

    return {
      success: true,
      data: {
        total_students: totalStudents,
        active_students: activeStudents,
        inactive_students: inactiveStudents,
        pending_students: 0, // Not implemented yet
        new_students_this_month: newStudentsThisMonth,
        students_by_status: {
          active: activeStudents,
          inactive: inactiveStudents,
          pending: 0,
        },
      },
    };
  }

  private getSortField(sort: SortField): string {
    switch (sort) {
      case SortField.NAME:
        return 'name';
      case SortField.EMAIL:
        return 'email';
      case SortField.CREATED_AT:
        return 'createdAt';
      default:
        return 'createdAt';
    }
  }

  // Stock Management Methods
  async getStocks(query: GetAdminStocksDto) {
    const { page, limit, search, sector, exchange, isActive, sort, order } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.stockRepository.createQueryBuilder('stock');

    // Apply filters
    if (sector) {
      queryBuilder.andWhere('stock.sector = :sector', { sector });
    }

    if (exchange) {
      queryBuilder.andWhere('stock.exchange = :exchange', { exchange });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('stock.isActive = :isActive', { isActive });
    }

    if (search) {
      queryBuilder.andWhere(
        '(stock.symbol ILIKE :search OR stock.name ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Apply sorting
    const sortField = this.getStockSortField(sort);
    queryBuilder.orderBy(`stock.${sortField}`, order.toUpperCase() as 'ASC' | 'DESC');

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    const [stocks, total] = await queryBuilder.getManyAndCount();

    return {
      success: true,
      data: {
        stocks: stocks.map(stock => ({
          id: stock.id,
          symbol: stock.symbol,
          name: stock.name,
          currentPrice: parseFloat(stock.currentPrice.toString()),
          changePercent: parseFloat(stock.changePercent.toString()),
          changeAmount: parseFloat(stock.changeAmount.toString()),
          volume: stock.volume,
          marketCap: parseFloat(stock.marketCap.toString()),
          peRatio: stock.peRatio ? parseFloat(stock.peRatio.toString()) : null,
          pbRatio: stock.pbRatio ? parseFloat(stock.pbRatio.toString()) : null,
          eps: stock.eps ? parseFloat(stock.eps.toString()) : null,
          roe: stock.roe ? parseFloat(stock.roe.toString()) : null,
          beta: stock.beta ? parseFloat(stock.beta.toString()) : null,
          dividend: stock.dividend ? parseFloat(stock.dividend.toString()) : null,
          dividendYield: stock.dividendYield ? parseFloat(stock.dividendYield.toString()) : null,
          sharesOutstanding: stock.sharesOutstanding ? parseFloat(stock.sharesOutstanding.toString()) : null,
          floatShares: stock.floatShares ? parseFloat(stock.floatShares.toString()) : null,
          insiderOwnership: stock.insiderOwnership ? parseFloat(stock.insiderOwnership.toString()) : null,
          institutionalOwnership: stock.institutionalOwnership ? parseFloat(stock.institutionalOwnership.toString()) : null,
          sector: stock.sector,
          industry: stock.industry,
          exchange: stock.exchange,
          high52w: stock.high52w ? parseFloat(stock.high52w.toString()) : null,
          low52w: stock.low52w ? parseFloat(stock.low52w.toString()) : null,
          avgVolume: stock.avgVolume,
          isActive: stock.isActive,
          annualPriceChangePercent: stock.annualPriceChangePercent ? parseFloat(stock.annualPriceChangePercent.toString()) : null,
          adminReasoning: stock.adminReasoning || null,
          created_at: stock.createdAt.toISOString(),
          updated_at: stock.updatedAt.toISOString(),
        })),
        pagination: {
          page,
          limit,
          total,
          total_pages: Math.ceil(total / limit),
        },
      },
    };
  }

  async getStockById(id: string) {
    const stock = await this.stockRepository.findOne({
      where: { id },
    });

    if (!stock) {
      throw new NotFoundException('Stock not found');
    }

    return {
      success: true,
      data: {
        id: stock.id,
        symbol: stock.symbol,
        name: stock.name,
        currentPrice: parseFloat(stock.currentPrice.toString()),
        changePercent: parseFloat(stock.changePercent.toString()),
        changeAmount: parseFloat(stock.changeAmount.toString()),
        volume: stock.volume,
        marketCap: parseFloat(stock.marketCap.toString()),
        peRatio: stock.peRatio ? parseFloat(stock.peRatio.toString()) : null,
        pbRatio: stock.pbRatio ? parseFloat(stock.pbRatio.toString()) : null,
        eps: stock.eps ? parseFloat(stock.eps.toString()) : null,
        roe: stock.roe ? parseFloat(stock.roe.toString()) : null,
        beta: stock.beta ? parseFloat(stock.beta.toString()) : null,
        dividend: stock.dividend ? parseFloat(stock.dividend.toString()) : null,
        dividendYield: stock.dividendYield ? parseFloat(stock.dividendYield.toString()) : null,
        sharesOutstanding: stock.sharesOutstanding ? parseFloat(stock.sharesOutstanding.toString()) : null,
        floatShares: stock.floatShares ? parseFloat(stock.floatShares.toString()) : null,
        insiderOwnership: stock.insiderOwnership ? parseFloat(stock.insiderOwnership.toString()) : null,
        institutionalOwnership: stock.institutionalOwnership ? parseFloat(stock.institutionalOwnership.toString()) : null,
        sector: stock.sector,
        industry: stock.industry,
        exchange: stock.exchange,
        high52w: stock.high52w ? parseFloat(stock.high52w.toString()) : null,
        low52w: stock.low52w ? parseFloat(stock.low52w.toString()) : null,
        avgVolume: stock.avgVolume,
        isActive: stock.isActive,
        annualPriceChangePercent: stock.annualPriceChangePercent ? parseFloat(stock.annualPriceChangePercent.toString()) : null,
        adminReasoning: stock.adminReasoning || null,
        created_at: stock.createdAt.toISOString(),
        updated_at: stock.updatedAt.toISOString(),
      },
    };
  }

  async createStock(createStockDto: CreateStockDto) {
    const { symbol, name, currentPrice, changePercent, changeAmount, volume, marketCap, peRatio, pbRatio, eps, roe, beta, dividend, dividendYield, sharesOutstanding, floatShares, insiderOwnership, institutionalOwnership, sector, industry, exchange, high52w, low52w, avgVolume, isActive, annualPriceChangePercent, adminReasoning } = createStockDto;

    // Check if symbol already exists
    const existingStock = await this.stockRepository.findOne({ where: { symbol } });
    if (existingStock) {
      throw new ConflictException('Stock symbol already exists');
    }

    // Create stock
    const stock = this.stockRepository.create({
      symbol,
      name,
      currentPrice,
      changePercent,
      changeAmount,
      volume,
      marketCap,
      peRatio,
      pbRatio,
      eps,
      roe,
      beta,
      dividend,
      dividendYield,
      sharesOutstanding,
      floatShares,
      insiderOwnership,
      institutionalOwnership,
      sector,
      industry,
      exchange,
      high52w,
      low52w,
      avgVolume,
      isActive: isActive !== undefined ? isActive : true,
      annualPriceChangePercent,
      adminReasoning,
    });

    const savedStock = await this.stockRepository.save(stock);

    return {
      success: true,
      data: {
        id: savedStock.id,
        symbol: savedStock.symbol,
        name: savedStock.name,
        currentPrice: parseFloat(savedStock.currentPrice.toString()),
        changePercent: parseFloat(savedStock.changePercent.toString()),
        changeAmount: parseFloat(savedStock.changeAmount.toString()),
        volume: savedStock.volume,
        marketCap: parseFloat(savedStock.marketCap.toString()),
        peRatio: savedStock.peRatio ? parseFloat(savedStock.peRatio.toString()) : null,
        pbRatio: savedStock.pbRatio ? parseFloat(savedStock.pbRatio.toString()) : null,
        eps: savedStock.eps ? parseFloat(savedStock.eps.toString()) : null,
        roe: savedStock.roe ? parseFloat(savedStock.roe.toString()) : null,
        beta: savedStock.beta ? parseFloat(savedStock.beta.toString()) : null,
        dividend: savedStock.dividend ? parseFloat(savedStock.dividend.toString()) : null,
        dividendYield: savedStock.dividendYield ? parseFloat(savedStock.dividendYield.toString()) : null,
        sharesOutstanding: savedStock.sharesOutstanding ? parseFloat(savedStock.sharesOutstanding.toString()) : null,
        floatShares: savedStock.floatShares ? parseFloat(savedStock.floatShares.toString()) : null,
        insiderOwnership: savedStock.insiderOwnership ? parseFloat(savedStock.insiderOwnership.toString()) : null,
        institutionalOwnership: savedStock.institutionalOwnership ? parseFloat(savedStock.institutionalOwnership.toString()) : null,
        sector: savedStock.sector,
        industry: savedStock.industry,
        exchange: savedStock.exchange,
        high52w: savedStock.high52w ? parseFloat(savedStock.high52w.toString()) : null,
        low52w: savedStock.low52w ? parseFloat(savedStock.low52w.toString()) : null,
        avgVolume: savedStock.avgVolume,
        isActive: savedStock.isActive,
        annualPriceChangePercent: savedStock.annualPriceChangePercent ? parseFloat(savedStock.annualPriceChangePercent.toString()) : null,
        adminReasoning: savedStock.adminReasoning || null,
        created_at: savedStock.createdAt.toISOString(),
        updated_at: savedStock.updatedAt.toISOString(),
      },
      message: 'Stock added successfully',
    };
  }

  async updateStock(id: string, updateStockDto: UpdateStockDto) {
    const stock = await this.stockRepository.findOne({
      where: { id },
    });

    if (!stock) {
      throw new NotFoundException('Stock not found');
    }

    // Update fields
    Object.keys(updateStockDto).forEach(key => {
      if (updateStockDto[key] !== undefined) {
        stock[key] = updateStockDto[key];
      }
    });

    const updatedStock = await this.stockRepository.save(stock);

    return {
      success: true,
      data: {
        id: updatedStock.id,
        symbol: updatedStock.symbol,
        name: updatedStock.name,
        currentPrice: parseFloat(updatedStock.currentPrice.toString()),
        changePercent: parseFloat(updatedStock.changePercent.toString()),
        changeAmount: parseFloat(updatedStock.changeAmount.toString()),
        volume: updatedStock.volume,
        marketCap: parseFloat(updatedStock.marketCap.toString()),
        peRatio: updatedStock.peRatio ? parseFloat(updatedStock.peRatio.toString()) : null,
        pbRatio: updatedStock.pbRatio ? parseFloat(updatedStock.pbRatio.toString()) : null,
        eps: updatedStock.eps ? parseFloat(updatedStock.eps.toString()) : null,
        roe: updatedStock.roe ? parseFloat(updatedStock.roe.toString()) : null,
        beta: updatedStock.beta ? parseFloat(updatedStock.beta.toString()) : null,
        dividend: updatedStock.dividend ? parseFloat(updatedStock.dividend.toString()) : null,
        dividendYield: updatedStock.dividendYield ? parseFloat(updatedStock.dividendYield.toString()) : null,
        sharesOutstanding: updatedStock.sharesOutstanding ? parseFloat(updatedStock.sharesOutstanding.toString()) : null,
        floatShares: updatedStock.floatShares ? parseFloat(updatedStock.floatShares.toString()) : null,
        insiderOwnership: updatedStock.insiderOwnership ? parseFloat(updatedStock.insiderOwnership.toString()) : null,
        institutionalOwnership: updatedStock.institutionalOwnership ? parseFloat(updatedStock.institutionalOwnership.toString()) : null,
        sector: updatedStock.sector,
        industry: updatedStock.industry,
        exchange: updatedStock.exchange,
        high52w: updatedStock.high52w ? parseFloat(updatedStock.high52w.toString()) : null,
        low52w: updatedStock.low52w ? parseFloat(updatedStock.low52w.toString()) : null,
        avgVolume: updatedStock.avgVolume,
        isActive: updatedStock.isActive,
        annualPriceChangePercent: updatedStock.annualPriceChangePercent ? parseFloat(updatedStock.annualPriceChangePercent.toString()) : null,
        adminReasoning: updatedStock.adminReasoning || null,
        created_at: updatedStock.createdAt.toISOString(),
        updated_at: updatedStock.updatedAt.toISOString(),
      },
      message: 'Stock information updated successfully',
    };
  }

  async deleteStock(id: string) {
    const stock = await this.stockRepository.findOne({
      where: { id },
    });

    if (!stock) {
      throw new NotFoundException('Stock not found');
    }

    // Soft delete - change isActive to false
    stock.isActive = false;
    await this.stockRepository.save(stock);

    return {
      success: true,
      message: 'Stock deleted successfully',
    };
  }

  async getStockStatistics() {
    const totalStocks = await this.stockRepository.count();
    const activeStocks = await this.stockRepository.count({ where: { isActive: true } });
    const inactiveStocks = await this.stockRepository.count({ where: { isActive: false } });

    // Get stocks by sector
    const stocksBySector = await this.stockRepository
      .createQueryBuilder('stock')
      .select('stock.sector, COUNT(*) as count')
      .where('stock.isActive = :isActive', { isActive: true })
      .groupBy('stock.sector')
      .getRawMany();

    // Get stocks by exchange
    const stocksByExchange = await this.stockRepository
      .createQueryBuilder('stock')
      .select('stock.exchange, COUNT(*) as count')
      .where('stock.isActive = :isActive', { isActive: true })
      .groupBy('stock.exchange')
      .getRawMany();

    return {
      success: true,
      data: {
        total_stocks: totalStocks,
        active_stocks: activeStocks,
        inactive_stocks: inactiveStocks,
        stocks_by_sector: stocksBySector.reduce((acc, item) => {
          acc[item.sector] = parseInt(item.count);
          return acc;
        }, {}),
        stocks_by_exchange: stocksByExchange.reduce((acc, item) => {
          acc[item.exchange] = parseInt(item.count);
          return acc;
        }, {}),
      },
    };
  }

  private getStockSortField(sort: AdminSortField): string {
    switch (sort) {
      case AdminSortField.SYMBOL:
        return 'symbol';
      case AdminSortField.NAME:
        return 'name';
      case AdminSortField.CURRENT_PRICE:
        return 'currentPrice';
      case AdminSortField.CHANGE_PERCENT:
        return 'changePercent';
      case AdminSortField.VOLUME:
        return 'volume';
      case AdminSortField.MARKET_CAP:
        return 'marketCap';
      case AdminSortField.SECTOR:
        return 'sector';
      case AdminSortField.EXCHANGE:
        return 'exchange';
      case AdminSortField.CREATED_AT:
        return 'createdAt';
      default:
        return 'createdAt';
    }
  }
}
