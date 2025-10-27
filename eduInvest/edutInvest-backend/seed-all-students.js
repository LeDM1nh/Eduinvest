const { DataSource } = require('typeorm');
const bcrypt = require('bcryptjs');
const { User } = require('./dist/src/user/entities/user.entity.js');
const { UserBalance } = require('./dist/src/stock/entities/user-balance.entity.js');
const { UserPortfolio } = require('./dist/src/stock/entities/user-portfolio.entity.js');
const { Transaction, TransactionType, TransactionStatus } = require('./dist/src/stock/entities/transaction.entity.js');
const { Stock } = require('./dist/src/stock/entities/stock.entity.js');
const { StockPrice } = require('./dist/src/stock/entities/stock-price.entity.js');
const { StockNews } = require('./dist/src/stock/entities/stock-news.entity.js');
const { AnalystRating } = require('./dist/src/stock/entities/analyst-rating.entity.js');
const { StockFinancials } = require('./dist/src/stock/entities/stock-financials.entity.js');
const { StockCompanyInfo } = require('./dist/src/stock/entities/stock-company-info.entity.js');
const { StockLeadership } = require('./dist/src/stock/entities/stock-leadership.entity.js');
const { StockShareholders } = require('./dist/src/stock/entities/stock-shareholders.entity.js');
const { StockInsiderTrading } = require('./dist/src/stock/entities/stock-insider-trading.entity.js');
const { StockCompanyHistory } = require('./dist/src/stock/entities/stock-company-history.entity.js');
const { LearningRecord, LearningRecordType, LearningRecordStatus } = require('./dist/src/stock/entities/learning-record.entity.js');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '12345678@Abc',
  database: process.env.DB_DATABASE || 'eduinvest',
  entities: [
    User, UserBalance, UserPortfolio, Transaction, Stock, StockPrice,
    StockNews, AnalystRating, StockFinancials, StockCompanyInfo,
    StockLeadership, StockShareholders, StockInsiderTrading,
    StockCompanyHistory, LearningRecord
  ],
  synchronize: false,
  logging: true,
});

async function seedAllStudents() {
  try {
    console.log('🚀 Starting to seed all students (student1-student10)...');
    
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    const userRepo = AppDataSource.getRepository(User);
    const userBalanceRepo = AppDataSource.getRepository(UserBalance);
    const userPortfolioRepo = AppDataSource.getRepository(UserPortfolio);
    const transactionRepo = AppDataSource.getRepository(Transaction);
    const stockRepo = AppDataSource.getRepository(Stock);
    const learningRecordRepo = AppDataSource.getRepository(LearningRecord);

    // Get all available stocks
    const allStocks = await stockRepo.find({ where: { isActive: true } });
    console.log(`📈 Found ${allStocks.length} active stocks`);

    if (allStocks.length === 0) {
      console.log('❌ No stocks found. Please run stock seeding first.');
      return;
    }

    // Define student profiles with different investment strategies
    const studentProfiles = [
      {
        email: 'student1@eduinvest.com',
        name: 'Alex Nguyen',
        strategy: 'diversified', // Diversified portfolio with both good and bad stocks
        riskLevel: 'medium'
      },
      {
        email: 'student2@eduinvest.com',
        name: 'Michael Nguyen',
        strategy: 'conservative', // Invests mainly in stable stocks
        riskLevel: 'low'
      },
      {
        email: 'student3@eduinvest.com',
        name: 'Sarah Tran',
        strategy: 'aggressive', // Invests in high-risk, high-reward stocks
        riskLevel: 'high'
      },
      {
        email: 'student4@eduinvest.com',
        name: 'David Le',
        strategy: 'balanced', // Balanced portfolio
        riskLevel: 'medium'
      },
      {
        email: 'student5@eduinvest.com',
        name: 'Emma Pham',
        strategy: 'growth', // Focuses on growth stocks
        riskLevel: 'medium'
      },
      {
        email: 'student6@eduinvest.com',
        name: 'James Hoang',
        strategy: 'value', // Focuses on undervalued stocks
        riskLevel: 'medium'
      },
      {
        email: 'student7@eduinvest.com',
        name: 'Lisa Vu',
        strategy: 'speculative', // Takes high risks with small positions
        riskLevel: 'high'
      },
      {
        email: 'student8@eduinvest.com',
        name: 'Robert Dang',
        strategy: 'income', // Focuses on dividend stocks
        riskLevel: 'low'
      },
      {
        email: 'student9@eduinvest.com',
        name: 'Maria Bui',
        strategy: 'momentum', // Follows market trends
        riskLevel: 'medium'
      },
      {
        email: 'student10@eduinvest.com',
        name: 'Kevin Ngo',
        strategy: 'contrarian', // Goes against market trends
        riskLevel: 'high'
      }
    ];

    for (let i = 0; i < studentProfiles.length; i++) {
      const profile = studentProfiles[i];
      const studentNumber = i + 1;
      
      console.log(`\n👤 Creating student${studentNumber}: ${profile.name} (${profile.email})`);
      console.log(`📊 Strategy: ${profile.strategy} (${profile.riskLevel} risk)`);

      // 1. CHECK IF USER EXISTS OR CREATE NEW USER
      let savedUser = await userRepo.findOne({ where: { email: profile.email } });
      
      if (!savedUser) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        const newUser = userRepo.create({
          email: profile.email,
          password: hashedPassword,
          name: profile.name,
          phone: `090000000${studentNumber.toString().padStart(2, '0')}`, // Generate phone number
          role: 'student',
          isActive: true,
        });

        savedUser = await userRepo.save(newUser);
        console.log(`✅ User created: ${savedUser.id}`);
      } else {
        console.log(`ℹ️ User already exists: ${savedUser.id}`);
      }

      // 2. CHECK IF BALANCE EXISTS OR CREATE NEW BALANCE
      let userBalance = await userBalanceRepo.findOne({ where: { userId: savedUser.id } });
      
      if (!userBalance) {
        const initialCapital = 100000000; // 100M VND
        userBalance = userBalanceRepo.create({
          userId: savedUser.id,
          cashBalance: initialCapital,
          totalAssets: initialCapital,
          initialCapital: initialCapital,
          totalProfit: 0,
          profitPercent: 0,
        });

        await userBalanceRepo.save(userBalance);
        console.log(`✅ Balance created: ${initialCapital.toLocaleString('vi-VN')} VND`);
      } else {
        console.log(`ℹ️ Balance already exists: ${userBalance.cashBalance.toLocaleString('vi-VN')} VND`);
      }

      // 3. GENERATE INVESTMENT STRATEGY
      const initialCapital = userBalance.initialCapital || 100000000; // 100M VND
      const { selectedStocks, transactions, learningRecords } = await generateInvestmentStrategy(
        savedUser.id,
        profile.strategy,
        profile.riskLevel,
        allStocks,
        initialCapital
      );

      // 4. CREATE TRANSACTIONS
      console.log(`📈 Creating ${transactions.length} transactions...`);
      const savedTransactions = [];
      for (const transaction of transactions) {
        const savedTransaction = await transactionRepo.save(transaction);
        savedTransactions.push(savedTransaction);
      }

      // 5. UPDATE USER BALANCE (subtract total investment)
      const totalInvestment = transactions.reduce((sum, t) => sum + t.netAmount, 0);
      const remainingCash = initialCapital - totalInvestment;
      
      await userBalanceRepo.update(savedUser.id, {
        cashBalance: remainingCash,
        totalAssets: remainingCash // Will be updated with portfolio value later
      });

      // 6. CREATE PORTFOLIO POSITIONS
      console.log(`📊 Creating portfolio positions...`);
      for (const [stockId, positionData] of selectedStocks.entries()) {
        const stock = allStocks.find(s => s.id === stockId);
        const currentValue = positionData.quantity * stock.currentPrice;
        const position = userPortfolioRepo.create({
          userId: savedUser.id,
          stockId: stockId,
          quantity: positionData.quantity,
          averagePrice: positionData.averagePrice,
          totalInvestment: positionData.totalInvestment,
          currentPrice: stock.currentPrice,
          currentValue: currentValue,
          profitLoss: currentValue - positionData.totalInvestment,
          profitPercent: ((currentValue - positionData.totalInvestment) / positionData.totalInvestment) * 100,
        });

        await userPortfolioRepo.save(position);
      }

      // 7. CREATE LEARNING RECORDS
      console.log(`📚 Creating ${learningRecords.length} learning records...`);
      for (const record of learningRecords) {
        await learningRecordRepo.save(record);
      }

      console.log(`🎉 Student${studentNumber} (${profile.name}) seeded successfully!`);
      console.log(`   💰 Initial Capital: ${initialCapital.toLocaleString('vi-VN')} VND`);
      console.log(`   💸 Total Investment: ${totalInvestment.toLocaleString('vi-VN')} VND`);
      console.log(`   💵 Remaining Cash: ${remainingCash.toLocaleString('vi-VN')} VND`);
      console.log(`   📈 Portfolio Positions: ${selectedStocks.size} stocks`);
      console.log(`   📚 Learning Records: ${learningRecords.length} records`);
    }

    console.log('\n🎉 ALL STUDENTS SEEDED SUCCESSFULLY!');
    console.log('📊 Summary:');
    console.log('   ✅ Created 10 students (student1-student10)');
    console.log('   ✅ Each student has different investment strategies');
    console.log('   ✅ Diversified portfolios and learning experiences');
    console.log('   ✅ Ready for testing analysis APIs with multiple students');

  } catch (error) {
    console.error('❌ Error seeding students:', error);
  } finally {
    await AppDataSource.destroy();
    console.log('🔌 Database connection closed');
  }
}

async function generateInvestmentStrategy(userId, strategy, riskLevel, allStocks, initialCapital) {
  const selectedStocks = new Map();
  const transactions = [];
  const learningRecords = [];

  // Define stock categories based on annual price change
  const goodStocks = allStocks.filter(s => s.annualPriceChangePercent > 0);
  const badStocks = allStocks.filter(s => s.annualPriceChangePercent < 0);
  const neutralStocks = allStocks.filter(s => s.annualPriceChangePercent === 0 || s.annualPriceChangePercent === null);

  let totalInvestment = 0;
  let transactionDate = new Date('2024-01-01');

  // Strategy-specific stock selection
  let stocksToInvest = [];
  switch (strategy) {
    case 'diversified':
      // For student1: Diversified portfolio with both good and bad stocks
      stocksToInvest = [...goodStocks.slice(0, 4), ...badStocks.slice(0, 5)];
      break;
    case 'conservative':
      stocksToInvest = [...goodStocks.slice(0, 3), ...neutralStocks.slice(0, 2)];
      break;
    case 'aggressive':
      stocksToInvest = [...badStocks.slice(0, 2), ...goodStocks.slice(0, 4)];
      break;
    case 'balanced':
      stocksToInvest = [...goodStocks.slice(0, 3), ...badStocks.slice(0, 2), ...neutralStocks.slice(0, 1)];
      break;
    case 'growth':
      stocksToInvest = goodStocks.slice(0, 5);
      break;
    case 'value':
      stocksToInvest = [...badStocks.slice(0, 3), ...neutralStocks.slice(0, 2)];
      break;
    case 'speculative':
      stocksToInvest = [...badStocks.slice(0, 4), ...goodStocks.slice(0, 2)];
      break;
    case 'income':
      stocksToInvest = [...goodStocks.slice(0, 2), ...neutralStocks.slice(0, 3)];
      break;
    case 'momentum':
      stocksToInvest = [...goodStocks.slice(0, 4), ...badStocks.slice(0, 1)];
      break;
    case 'contrarian':
      stocksToInvest = [...badStocks.slice(0, 4), ...neutralStocks.slice(0, 1)];
      break;
  }

  // Generate transactions for each stock
  for (const stock of stocksToInvest) {
    if (totalInvestment >= initialCapital * 0.9) break; // Don't invest more than 90% of capital

    // Determine position size based on risk level and strategy
    let maxPositionSize = initialCapital * 0.15; // Max 15% per stock
    if (riskLevel === 'high') maxPositionSize = initialCapital * 0.25;
    if (riskLevel === 'low') maxPositionSize = initialCapital * 0.10;
    
    // For diversified strategy (student1), allocate more to good stocks
    if (strategy === 'diversified') {
      if (stock.annualPriceChangePercent > 0) {
        maxPositionSize = initialCapital * 0.20; // 20% for good stocks
      } else {
        maxPositionSize = initialCapital * 0.12; // 12% for bad stocks
      }
    }

    // Random quantity (1-10 transactions per stock)
    const numTransactions = Math.floor(Math.random() * 5) + 1;
    let totalQuantity = 0;
    let totalCost = 0;

    for (let i = 0; i < numTransactions; i++) {
      const quantity = Math.floor(Math.random() * 100) + 10;
      const price = parseFloat(stock.currentPrice.toString()) * (0.8 + Math.random() * 0.4); // Price variation
      const totalAmount = quantity * price;
      const tradingFee = totalAmount * 0.001; // 0.1% trading fee
      const netAmount = totalAmount + tradingFee;

      if (totalInvestment + netAmount > maxPositionSize) break;

      transactions.push({
        userId: userId,
        stockId: stock.id,
        transactionType: TransactionType.BUY,
        quantity: quantity,
        price: price,
        totalAmount: totalAmount,
        tradingFee: tradingFee,
        netAmount: netAmount,
        transactionDate: new Date(transactionDate.getTime() + i * 24 * 60 * 60 * 1000),
        status: TransactionStatus.COMPLETED
      });

      totalQuantity += quantity;
      totalCost += netAmount;
      totalInvestment += netAmount;
    }

    if (totalQuantity > 0) {
      selectedStocks.set(stock.id, {
        quantity: totalQuantity,
        averagePrice: totalCost / totalQuantity,
        totalInvestment: totalCost
      });

      // Create learning record for this investment
      learningRecords.push({
        userId: userId,
        stockId: stock.id,
        transactionId: transactions[transactions.length - 1]?.id,
        type: LearningRecordType.FINANCIAL_RED_FLAG,
        title: `Investment in ${stock.symbol} - ${strategy} Strategy`,
        description: `You invested in ${stock.symbol} using the ${strategy} strategy. ${stock.annualPriceChangePercent > 0 ? 'This stock has good growth prospects.' : 'This stock is facing difficulties.'}`,
        redFlagCategory: stock.annualPriceChangePercent > 0 ? 'success' : 'warning',
        redFlagReason: stock.adminReasoning || 'No special information',
        stockPriceAtTime: parseFloat(stock.currentPrice.toString()),
        quantityPurchased: totalQuantity,
        totalInvestment: totalCost,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    transactionDate = new Date(transactionDate.getTime() + 7 * 24 * 60 * 60 * 1000); // Move to next week
  }

  return { selectedStocks, transactions, learningRecords };
}

// Run the seeder
seedAllStudents().catch(console.error);
