const { DataSource } = require('typeorm');
const path = require('path');

// Import entities
const { User } = require('./dist/src/user/entities/user.entity.js');
const { Stock } = require('./dist/src/stock/entities/stock.entity.js');
const { StockPrice } = require('./dist/src/stock/entities/stock-price.entity.js');
const { Transaction, TransactionType, TransactionStatus } = require('./dist/src/stock/entities/transaction.entity.js');
const { UserBalance } = require('./dist/src/stock/entities/user-balance.entity.js');
const { UserPortfolio } = require('./dist/src/stock/entities/user-portfolio.entity.js');
const { LearningRecord, LearningRecordType, LearningRecordStatus } = require('./dist/src/stock/entities/learning-record.entity.js');
const { StockFinancials } = require('./dist/src/stock/entities/stock-financials.entity.js');
const { StockNews } = require('./dist/src/stock/entities/stock-news.entity.js');
const { AnalystRating } = require('./dist/src/stock/entities/analyst-rating.entity.js');
const { StockLeadership } = require('./dist/src/stock/entities/stock-leadership.entity.js');
const { StockShareholders } = require('./dist/src/stock/entities/stock-shareholders.entity.js');
const { StockInsiderTrading } = require('./dist/src/stock/entities/stock-insider-trading.entity.js');
const { StockCompanyInfo } = require('./dist/src/stock/entities/stock-company-info.entity.js');
const { StockCompanyHistory } = require('./dist/src/stock/entities/stock-company-history.entity.js');

// Database configuration
const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '12345678@Abc',
  database: process.env.DB_DATABASE || 'eduinvest',
  entities: [
    User,
    Stock,
    StockPrice,
    Transaction,
    UserBalance,
    UserPortfolio,
    LearningRecord,
    StockFinancials,
    StockNews,
    AnalystRating,
    StockLeadership,
    StockShareholders,
    StockInsiderTrading,
    StockCompanyInfo,
    StockCompanyHistory,
  ],
  synchronize: false,
  logging: true,
});

async function seedTransactionsAndLearning() {
  try {
    console.log('🔄 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');

    // Get repositories
    const userRepo = AppDataSource.getRepository(User);
    const stockRepo = AppDataSource.getRepository(Stock);
    const transactionRepo = AppDataSource.getRepository(Transaction);
    const userBalanceRepo = AppDataSource.getRepository(UserBalance);
    const userPortfolioRepo = AppDataSource.getRepository(UserPortfolio);
    const learningRecordRepo = AppDataSource.getRepository(LearningRecord);
    const stockFinancialsRepo = AppDataSource.getRepository(StockFinancials);
    const stockNewsRepo = AppDataSource.getRepository(StockNews);
    const analystRatingRepo = AppDataSource.getRepository(AnalystRating);
    const stockLeadershipRepo = AppDataSource.getRepository(StockLeadership);
    const stockShareholdersRepo = AppDataSource.getRepository(StockShareholders);
    const stockInsiderTradingRepo = AppDataSource.getRepository(StockInsiderTrading);

    // Find student1 user
    console.log('🔍 Finding student1 user...');
    let student1 = await userRepo.findOne({
      where: { email: 'student1@eduinvest.com' }
    });

    if (!student1) {
      console.log('❌ Student1 user not found. Please create student1 account first.');
      return;
    }

    console.log(`✅ Found student1 user with ID: ${student1.id}`);

    // Find GAS stock
    console.log('🔍 Finding GAS stock...');
    let gasStock = await stockRepo.findOne({
      where: { symbol: 'GAS' }
    });

    if (!gasStock) {
      console.log('❌ GAS stock not found. Please run stock seeding first.');
      return;
    }

    console.log(`✅ Found GAS stock with ID: ${gasStock.id}`);

    // Find additional stocks for diversified portfolio (both good and bad stocks)
    console.log('🔍 Finding additional stocks for diversified portfolio...');
    const additionalStocks = await stockRepo.find({
      where: [
        { symbol: 'VIC' }, // Vingroup - GOOD (annualPriceChangePercent: +25.0%)
        { symbol: 'VHM' }, // Vinhomes - GOOD (annualPriceChangePercent: +18.2%)
        { symbol: 'VNM' }, // Vinamilk - GOOD (annualPriceChangePercent: +12.8%)
        { symbol: 'MSN' }, // Masan - NEUTRAL (annualPriceChangePercent: +5.5%)
        { symbol: 'VCB' }, // Vietcombank - BAD (annualPriceChangePercent: -8.5%)
        { symbol: 'HPG' }, // Hòa Phát - BAD (annualPriceChangePercent: -12.3%)
        { symbol: 'VRE' }, // Vincom Retail - BAD (annualPriceChangePercent: -15.8%)
        { symbol: 'MWG' }  // Mobile World - BAD (annualPriceChangePercent: -18.7%)
      ]
    });

    if (additionalStocks.length === 0) {
      console.log('❌ Additional stocks not found. Please run stock seeding first.');
      return;
    }

    console.log(`✅ Found ${additionalStocks.length} additional stocks for investment`);

    // 1. CREATE USER BALANCE (if not exists)
    console.log('💰 Setting up user balance...');
    let userBalance = await userBalanceRepo.findOne({
      where: { userId: student1.id }
    });

    if (!userBalance) {
      userBalance = userBalanceRepo.create({
        userId: student1.id,
        cashBalance: 100000000, // 100M VND
        totalAssets: 100000000,
        initialCapital: 100000000,
        totalProfit: 0,
        profitPercent: 0,
      });
      await userBalanceRepo.save(userBalance);
      console.log('✅ User balance created');
    } else {
      console.log('ℹ️ User balance already exists');
    }

    // 2. CREATE TRANSACTIONS (Diversified Portfolio - Good and Bad Stocks)
    console.log('📈 Creating diversified portfolio transactions...');
    
    const transactions = [
      // GAS transactions (BAD stock - annualPriceChangePercent: -22.1%)
      // Student invests moderately in GAS initially (learning from mistakes)
      {
        userId: student1.id,
        stockId: gasStock.id,
        transactionType: TransactionType.BUY,
        quantity: 50, // Reduced allocation
        price: 89000,
        totalAmount: 4450000,
        tradingFee: 4450,
        netAmount: 4454450,
        transactionDate: new Date('2024-01-15T10:30:00Z'),
        status: TransactionStatus.COMPLETED
      },
      {
        userId: student1.id,
        stockId: gasStock.id,
        transactionType: TransactionType.BUY,
        quantity: 30, // Reduced allocation
        price: 87500,
        totalAmount: 2625000,
        tradingFee: 2625,
        netAmount: 2627625,
        transactionDate: new Date('2024-01-20T14:15:00Z'),
        status: TransactionStatus.COMPLETED
      },
      {
        userId: student1.id,
        stockId: gasStock.id,
        transactionType: TransactionType.BUY,
        quantity: 50, // Reduced allocation
        price: 92000,
        totalAmount: 4600000,
        tradingFee: 4600,
        netAmount: 4604600,
        transactionDate: new Date('2024-02-01T09:45:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // GOOD STOCKS (High allocation for profitability)
      // VIC (Vingroup) - GOOD stock (annualPriceChangePercent: +25.0%)
      // Student learns and invests more in good stocks
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VIC')?.id,
        transactionType: TransactionType.BUY,
        quantity: 300, // Increased allocation significantly
        price: 45000,
        totalAmount: 13500000,
        tradingFee: 13500,
        netAmount: 13513500,
        transactionDate: new Date('2024-02-10T11:20:00Z'),
        status: TransactionStatus.COMPLETED
      },
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VIC')?.id,
        transactionType: TransactionType.BUY,
        quantity: 200, // Increased allocation
        price: 47000,
        totalAmount: 9400000,
        tradingFee: 9400,
        netAmount: 9409400,
        transactionDate: new Date('2024-02-25T14:30:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // VHM (Vinhomes) - GOOD stock (annualPriceChangePercent: +18.2%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VHM')?.id,
        transactionType: TransactionType.BUY,
        quantity: 400, // Increased allocation
        price: 32000,
        totalAmount: 12800000,
        tradingFee: 12800,
        netAmount: 12812800,
        transactionDate: new Date('2024-03-01T09:30:00Z'),
        status: TransactionStatus.COMPLETED
      },
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VHM')?.id,
        transactionType: TransactionType.BUY,
        quantity: 300, // Increased allocation
        price: 33000,
        totalAmount: 9900000,
        tradingFee: 9900,
        netAmount: 9909900,
        transactionDate: new Date('2024-03-18T13:45:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // VNM (Vinamilk) - GOOD stock (annualPriceChangePercent: +12.8%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VNM')?.id,
        transactionType: TransactionType.BUY,
        quantity: 150, // Increased allocation
        price: 72000,
        totalAmount: 10800000,
        tradingFee: 10800,
        netAmount: 10810800,
        transactionDate: new Date('2024-03-10T10:15:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // MSN (Masan Group) - NEUTRAL stock (annualPriceChangePercent: +5.5%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'MSN')?.id,
        transactionType: TransactionType.BUY,
        quantity: 150, // Increased allocation
        price: 68000,
        totalAmount: 10200000,
        tradingFee: 10200,
        netAmount: 10210200,
        transactionDate: new Date('2024-03-20T14:20:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // BAD STOCKS (Lower allocation to minimize losses)
      // VCB (Vietcombank) - BAD stock (annualPriceChangePercent: -8.5%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VCB')?.id,
        transactionType: TransactionType.BUY,
        quantity: 30, // Further reduced allocation
        price: 85000,
        totalAmount: 2550000,
        tradingFee: 2550,
        netAmount: 2552550,
        transactionDate: new Date('2024-03-05T09:15:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // HPG (Hòa Phát) - BAD stock (annualPriceChangePercent: -12.3%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'HPG')?.id,
        transactionType: TransactionType.BUY,
        quantity: 80, // Further reduced allocation
        price: 28500,
        totalAmount: 2280000,
        tradingFee: 2280,
        netAmount: 2282280,
        transactionDate: new Date('2024-03-15T10:45:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // VRE (Vincom Retail) - BAD stock (annualPriceChangePercent: -15.8%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'VRE')?.id,
        transactionType: TransactionType.BUY,
        quantity: 50, // Further reduced allocation
        price: 18500,
        totalAmount: 925000,
        tradingFee: 925,
        netAmount: 925925,
        transactionDate: new Date('2024-03-25T11:30:00Z'),
        status: TransactionStatus.COMPLETED
      },
      
      // MWG (Mobile World) - BAD stock (annualPriceChangePercent: -18.7%)
      {
        userId: student1.id,
        stockId: additionalStocks.find(s => s.symbol === 'MWG')?.id,
        transactionType: TransactionType.BUY,
        quantity: 40, // Further reduced allocation
        price: 42000,
        totalAmount: 1680000,
        tradingFee: 1680,
        netAmount: 1681680,
        transactionDate: new Date('2024-04-02T13:10:00Z'),
        status: TransactionStatus.COMPLETED
      }
    ];

    const savedTransactions = [];
    for (const transactionData of transactions) {
      const existing = await transactionRepo.findOne({
        where: { 
          userId: transactionData.userId,
          stockId: transactionData.stockId,
          transactionDate: transactionData.transactionDate
        }
      });

      if (!existing) {
        const transaction = transactionRepo.create(transactionData);
        const savedTransaction = await transactionRepo.save(transaction);
        savedTransactions.push(savedTransaction);
      }
    }
    console.log(`✅ Created ${savedTransactions.length} transactions`);

    // 3. UPDATE USER PORTFOLIO
    console.log('💼 Updating user portfolio...');
    
    // Group transactions by stock
    const stockTransactions = {};
    transactions.forEach(t => {
      if (!stockTransactions[t.stockId]) {
        stockTransactions[t.stockId] = [];
      }
      stockTransactions[t.stockId].push(t);
    });

    // Create/update portfolio for each stock
    const allStocks = [gasStock, ...additionalStocks];
    let totalPortfolioValue = 0;

    for (const stock of allStocks) {
      const stockTxs = stockTransactions[stock.id] || [];
      if (stockTxs.length === 0) continue;

      const totalQuantity = stockTxs.reduce((sum, t) => sum + t.quantity, 0);
      const avgPrice = stockTxs.reduce((sum, t) => sum + (t.price * t.quantity), 0) / totalQuantity;
      const totalInvested = stockTxs.reduce((sum, t) => sum + t.netAmount, 0);
      const currentValue = totalQuantity * stock.currentPrice;
      totalPortfolioValue += currentValue;

      let portfolio = await userPortfolioRepo.findOne({
        where: { userId: student1.id, stockId: stock.id }
      });

      if (!portfolio) {
        portfolio = userPortfolioRepo.create({
          userId: student1.id,
          stockId: stock.id,
          quantity: totalQuantity,
          averagePrice: Math.round(avgPrice),
          totalInvestment: totalInvested,
          currentValue: currentValue,
        });
      } else {
        portfolio.quantity = totalQuantity;
        portfolio.averagePrice = Math.round(avgPrice);
        portfolio.totalInvestment = totalInvested;
        portfolio.currentValue = currentValue;
      }

      await userPortfolioRepo.save(portfolio);
      console.log(`✅ Portfolio updated for ${stock.symbol}: ${totalQuantity} shares`);
    }

    console.log('✅ User portfolio updated for all stocks');

    // 4. UPDATE USER BALANCE
    console.log('💰 Updating user balance...');
    const totalSpent = transactions.reduce((sum, t) => sum + t.netAmount, 0);
    const newCashBalance = 100000000 - totalSpent;
    const totalAssets = newCashBalance + totalPortfolioValue;
    
    await userBalanceRepo.update(
      { userId: student1.id },
      {
        cashBalance: newCashBalance,
        totalAssets: totalAssets,
      }
    );
    console.log(`✅ User balance updated: Cash: ${newCashBalance.toLocaleString()}VND, Total Assets: ${totalAssets.toLocaleString()}VND`);

    // 5. CREATE LEARNING RECORDS (Lessons from Diversified Portfolio)
    console.log('📚 Creating learning records from diversified portfolio experience...');

    const learningRecords = [];

    // Learning from BAD investments (GAS)
    const financialRedFlags = await stockFinancialsRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true },
      take: 2
    });

    for (const financial of financialRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[0]?.id,
        type: LearningRecordType.FINANCIAL_RED_FLAG,
        title: `Lesson from GAS investment: ${financial.period}`,
        description: `You invested in GAS despite having financial red flags. This is a lesson about the need to carefully analyze financial reports and avoid investing too much in a high-risk stock.`,
        redFlagCategory: 'financial',
        redFlagReason: financial.redFlagReason,
        stockPriceAtTime: 89000,
        quantityPurchased: 100,
        totalInvestment: 8908900,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Learning from GOOD investments (VIC, VHM, VNM)
    const vicStock = additionalStocks.find(s => s.symbol === 'VIC');
    const vhmStock = additionalStocks.find(s => s.symbol === 'VHM');
    const vnmStock = additionalStocks.find(s => s.symbol === 'VNM');

    // VIC Learning Record
    learningRecords.push({
      userId: student1.id,
      stockId: vicStock?.id,
      transactionId: savedTransactions.find(t => t.stockId === vicStock?.id)?.id,
      type: LearningRecordType.FINANCIAL_RED_FLAG,
      title: 'Successful Investment Strategy: VIC',
      description: `You invested in VIC - a stock with good growth prospects (+25%/year). This is an example of analyzing and selecting quality stocks.`,
      redFlagCategory: 'success',
      redFlagReason: 'New real estate projects, positive housing policies',
      stockPriceAtTime: 45000,
      quantityPurchased: 200,
      totalInvestment: 9009000,
      status: LearningRecordStatus.ACTIVE,
    });

    // VHM Learning Record
    learningRecords.push({
      userId: student1.id,
      stockId: vhmStock?.id,
      transactionId: savedTransactions.find(t => t.stockId === vhmStock?.id)?.id,
      type: LearningRecordType.FINANCIAL_RED_FLAG,
      title: 'Successful Diversification: VHM',
      description: `You invested in VHM (+18.2%/year) to diversify your portfolio. This is a good strategy to reduce risk and increase profit opportunities.`,
      redFlagCategory: 'diversification',
      redFlagReason: 'Positive real estate policies, successful projects',
      stockPriceAtTime: 32000,
      quantityPurchased: 300,
      totalInvestment: 9609600,
      status: LearningRecordStatus.ACTIVE,
    });

    // VNM Learning Record
    learningRecords.push({
      userId: student1.id,
      stockId: vnmStock?.id,
      transactionId: savedTransactions.find(t => t.stockId === vnmStock?.id)?.id,
      type: LearningRecordType.FINANCIAL_RED_FLAG,
      title: 'Investment in Stable Consumer Sector: VNM',
      description: `You invested in VNM (+12.8%/year) - a stock in the stable consumer sector. This is a safe and sustainable way to invest.`,
      redFlagCategory: 'stable_investment',
      redFlagReason: 'Growing dairy market, successful new products',
      stockPriceAtTime: 72000,
      quantityPurchased: 100,
      totalInvestment: 7207200,
      status: LearningRecordStatus.ACTIVE,
    });

    // News Red Flags
    const newsRedFlags = await stockNewsRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true, isActive: true },
      take: 2
    });

    for (const news of newsRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[1]?.id,
        type: LearningRecordType.NEWS_RED_FLAG,
        title: `Warning News: ${news.title}`,
        description: `You bought GAS stock despite negative news about the company. Following and analyzing news is an important skill in investing.`,
        redFlagCategory: 'news',
        redFlagReason: news.redFlagReason,
        stockPriceAtTime: 87500,
        quantityPurchased: 50,
        totalInvestment: 4379375,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Analyst Rating Red Flags
    const analystRedFlags = await analystRatingRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true, isActive: true },
      take: 2
    });

    for (const rating of analystRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[2]?.id,
        type: LearningRecordType.ANALYST_RED_FLAG,
        title: `Warning Rating from ${rating.analystName}`,
        description: `You bought GAS stock despite analyst ${rating.analystName} issuing warnings about the company. Consulting expert opinions is an important part of the investment decision-making process.`,
        redFlagCategory: 'analyst',
        redFlagReason: rating.redFlagReason,
        stockPriceAtTime: 92000,
        quantityPurchased: 200,
        totalInvestment: 18418400,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Leadership Red Flags
    const leadershipRedFlags = await stockLeadershipRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true },
      take: 1
    });

    for (const leader of leadershipRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[0]?.id,
        type: LearningRecordType.LEADERSHIP_RED_FLAG,
        title: `Leadership Warning: ${leader.position}`,
        description: `You bought GAS stock despite warnings about the leadership. Leadership quality is an important factor affecting company performance.`,
        redFlagCategory: 'leadership',
        redFlagReason: leader.redFlagReason,
        stockPriceAtTime: 89000,
        quantityPurchased: 100,
        totalInvestment: 8908900,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Shareholder Red Flags
    const shareholderRedFlags = await stockShareholdersRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true },
      take: 1
    });

    for (const shareholder of shareholderRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[1]?.id,
        type: LearningRecordType.SHAREHOLDER_RED_FLAG,
        title: `Shareholder Warning: ${shareholder.name}`,
        description: `You bought GAS stock despite warnings about major shareholder activities. Monitoring major shareholder activities can provide important information about company prospects.`,
        redFlagCategory: 'shareholder',
        redFlagReason: shareholder.redFlagReason,
        stockPriceAtTime: 87500,
        quantityPurchased: 50,
        totalInvestment: 4379375,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Insider Trading Red Flags
    const insiderRedFlags = await stockInsiderTradingRepo.find({
      where: { stockId: gasStock.id, isRedFlag: true },
      take: 2
    });

    for (const insider of insiderRedFlags) {
      learningRecords.push({
        userId: student1.id,
        stockId: gasStock.id,
        transactionId: savedTransactions[2]?.id,
        type: LearningRecordType.INSIDER_TRADING_RED_FLAG,
        title: `Warning Insider Trading: ${insider.name}`,
        description: `You bought GAS stock despite warnings about unusual insider trading. Management trading can reflect the real prospects of the company.`,
        redFlagCategory: 'insider_trading',
        redFlagReason: insider.redFlagReason,
        stockPriceAtTime: 92000,
        quantityPurchased: 200,
        totalInvestment: 18418400,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Learning records for additional stocks
    console.log('📚 Creating learning records for additional stocks...');
    
    // VIC (Vingroup) - Real estate sector risks
    const vicStockForLearning = additionalStocks.find(s => s.symbol === 'VIC');
    if (vicStockForLearning) {
      learningRecords.push({
        userId: student1.id,
        stockId: vicStockForLearning.id,
        transactionId: savedTransactions.find(t => t.stockId === vicStockForLearning.id)?.id,
        type: LearningRecordType.STOCK_PURCHASE,
        title: 'Investment in Vingroup Stock (VIC)',
        description: 'You invested in VIC - a stock in the real estate sector. This is an opportunity to learn about analyzing stocks in the real estate industry, including factors such as housing policies, interest rates, and economic cycles.',
        redFlagCategory: 'sector_analysis',
        redFlagReason: 'The real estate sector is highly cyclical and depends on many macroeconomic factors',
        stockPriceAtTime: 45000,
        quantityPurchased: 150,
        totalInvestment: 6756750,
        status: LearningRecordStatus.ACTIVE,
      });

      learningRecords.push({
        userId: student1.id,
        stockId: vicStock.id,
        transactionId: savedTransactions.find(t => t.stockId === vicStock.id && t.price === 47000)?.id,
        type: LearningRecordType.RISK_WARNING,
        title: 'Risk Warning: Higher Price Purchase of VIC',
        description: 'You bought more VIC at a higher price (47,000 VND) compared to the previous purchase (45,000 VND). This may reflect an upward trend or confidence in the company prospects.',
        redFlagCategory: 'price_momentum',
        redFlagReason: 'Buying at higher prices can increase risk if the market reverses',
        stockPriceAtTime: 47000,
        quantityPurchased: 100,
        totalInvestment: 4704700,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // VCB (Vietcombank) - Banking sector
    const vcbStock = additionalStocks.find(s => s.symbol === 'VCB');
    if (vcbStock) {
      learningRecords.push({
        userId: student1.id,
        stockId: vcbStock.id,
        transactionId: savedTransactions.find(t => t.stockId === vcbStock.id)?.id,
        type: LearningRecordType.STOCK_PURCHASE,
        title: 'Investment in Vietcombank Stock (VCB)',
        description: 'You invested in VCB - one of the largest banks in Vietnam. This is an opportunity to learn about analyzing banking stocks, including metrics such as NIM, ROE, bad debt ratio, and monetary policy.',
        redFlagCategory: 'banking_analysis',
        redFlagReason: 'Banking stocks are strongly influenced by interest rates and economic cycles',
        stockPriceAtTime: 85000,
        quantityPurchased: 80,
        totalInvestment: 6806800,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // HPG (Hoa Phat) - Steel/Construction
    const hpgStock = additionalStocks.find(s => s.symbol === 'HPG');
    if (hpgStock) {
      learningRecords.push({
        userId: student1.id,
        stockId: hpgStock.id,
        transactionId: savedTransactions.find(t => t.stockId === hpgStock.id)?.id,
        type: LearningRecordType.STOCK_PURCHASE,
        title: 'Investment in Hoa Phat Stock (HPG)',
        description: 'You invested in HPG - a leading steel and construction company. This is an opportunity to learn about analyzing stocks in heavy industry, including factors such as raw material prices, construction demand, and economic cycles.',
        redFlagCategory: 'industrial_analysis',
        redFlagReason: 'The steel industry depends heavily on raw material prices and construction demand',
        stockPriceAtTime: 28500,
        quantityPurchased: 200,
        totalInvestment: 5705700,
        status: LearningRecordStatus.ACTIVE,
      });

      learningRecords.push({
        userId: student1.id,
        stockId: hpgStock.id,
        transactionId: savedTransactions.find(t => t.stockId === hpgStock.id && t.price === 27500)?.id,
        type: LearningRecordType.RISK_WARNING,
        title: 'Dollar-Cost Averaging Strategy for HPG',
        description: 'You bought more HPG at a lower price (27,500 VND) compared to the previous purchase (28,500 VND). This could be a "dollar-cost averaging" strategy - buying at lower prices to reduce the average cost.',
        redFlagCategory: 'investment_strategy',
        redFlagReason: 'Dollar-cost averaging strategy needs to ensure long-term prospects remain positive',
        stockPriceAtTime: 27500,
        quantityPurchased: 150,
        totalInvestment: 4129125,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // MSN (Masan Group) - Consumer goods
    const msnStock = additionalStocks.find(s => s.symbol === 'MSN');
    if (msnStock) {
      learningRecords.push({
        userId: student1.id,
        stockId: msnStock.id,
        transactionId: savedTransactions.find(t => t.stockId === msnStock.id)?.id,
        type: LearningRecordType.STOCK_PURCHASE,
        title: 'Investment in Masan Group Stock (MSN)',
        description: 'You invested in MSN - a multi-sector consumer goods conglomerate. This is an opportunity to learn about analyzing stocks in the consumer goods industry, including factors such as brand power, market share, supply chain, and consumer trends.',
        redFlagCategory: 'consumer_analysis',
        redFlagReason: 'The consumer goods industry is stable but highly competitive',
        stockPriceAtTime: 65000,
        quantityPurchased: 120,
        totalInvestment: 7807800,
        status: LearningRecordStatus.ACTIVE,
      });
    }

    // Save all learning records
    for (const recordData of learningRecords) {
      const existing = await learningRecordRepo.findOne({
        where: { 
          userId: recordData.userId,
          stockId: recordData.stockId,
          type: recordData.type,
          title: recordData.title
        }
      });

      if (!existing) {
        const record = learningRecordRepo.create(recordData);
        await learningRecordRepo.save(record);
      }
    }

    console.log(`✅ Created ${learningRecords.length} learning records`);

    console.log('\n🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('📊 Diversified Portfolio for student1 has been seeded:');
    console.log('   ✅ User Balance (100M VND initial)');
    console.log(`   ✅ Transactions (${transactions.length} buy orders across 9 stocks)`);
    console.log('   ✅ User Portfolio (Balanced mix of GOOD and BAD stocks)');
    console.log(`   ✅ Learning Records (${learningRecords.length} lessons from diversified experience)`);
    console.log('\n📈 Portfolio Summary (Profitable Strategy):');
    console.log('   🔴 BAD STOCKS (Minimal allocation):');
    console.log('     - GAS: 130 shares (Petroleum) -22.1%/year');
    console.log('     - VCB: 30 shares (Banking) -8.5%/year');
    console.log('     - HPG: 80 shares (Steel) -12.3%/year');
    console.log('     - VRE: 50 shares (Retail) -15.8%/year');
    console.log('     - MWG: 40 shares (Mobile) -18.7%/year');
    console.log('   🟢 GOOD STOCKS (High allocation):');
    console.log('     - VIC: 500 shares (Real Estate) +25.0%/year');
    console.log('     - VHM: 700 shares (Real Estate) +18.2%/year');
    console.log('     - VNM: 150 shares (Dairy) +12.8%/year');
    console.log('     - MSN: 150 shares (Consumer) +5.5%/year');
    console.log('\n📚 Learning Records Summary:');
    console.log('   - Portfolio Diversification: Lessons on risk management');
    console.log('   - Good vs Bad Investments: Comparing successful and failed strategies');
    console.log('   - Sector Analysis: Understanding different industries');
    console.log('   - Risk Management: How diversification protects portfolio');
    console.log('\n🎓 Educational Value (Profitable Portfolio with Learning):');
    console.log('   - Student learns from initial mistakes but adjusts strategy');
    console.log('   - Higher allocation to good stocks ensures profitability');
    console.log('   - Lower allocation to bad stocks minimizes losses');
    console.log('   - Demonstrates effective portfolio diversification');
    console.log('   - Shows importance of learning from red flags and adjusting strategy');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seeding
seedTransactionsAndLearning();
