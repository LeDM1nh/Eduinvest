const { DataSource } = require('typeorm');
const path = require('path');

// Import entities
const { User } = require('./dist/src/user/entities/user.entity.js');
const { Stock } = require('./dist/src/stock/entities/stock.entity.js');
const { StockPrice } = require('./dist/src/stock/entities/stock-price.entity.js');
const { UserPortfolio } = require('./dist/src/stock/entities/user-portfolio.entity.js');
const { Transaction } = require('./dist/src/stock/entities/transaction.entity.js');
const { UserBalance } = require('./dist/src/stock/entities/user-balance.entity.js');
const { StockNews } = require('./dist/src/stock/entities/stock-news.entity.js');
const { AnalystRating } = require('./dist/src/stock/entities/analyst-rating.entity.js');
const { StockFinancials } = require('./dist/src/stock/entities/stock-financials.entity.js');
const { StockCompanyInfo } = require('./dist/stock/entities/stock-company-info.entity.js');
const { StockLeadership } = require('./dist/src/stock/entities/stock-leadership.entity.js');
const { StockShareholders } = require('./dist/src/stock/entities/stock-shareholders.entity.js');
const { StockInsiderTrading } = require('./dist/src/stock/entities/stock-insider-trading.entity.js');
const { StockCompanyHistory } = require('./dist/src/stock/entities/stock-company-history.entity.js');
const { LearningRecord } = require('./dist/src/stock/entities/learning-record.entity.js');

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
    UserPortfolio,
    Transaction,
    UserBalance,
    StockNews,
    AnalystRating,
    StockFinancials,
    StockCompanyInfo,
    StockLeadership,
    StockShareholders,
    StockInsiderTrading,
    StockCompanyHistory,
    LearningRecord,
  ],
  synchronize: false,
  logging: true,
});

async function seedDetailedVICData() {
  try {
    console.log('🔄 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');

    // Get repositories
    const stockRepo = AppDataSource.getRepository(Stock);
    const stockPriceRepo = AppDataSource.getRepository(StockPrice);
    const stockNewsRepo = AppDataSource.getRepository(StockNews);
    const analystRatingRepo = AppDataSource.getRepository(AnalystRating);
    const stockFinancialsRepo = AppDataSource.getRepository(StockFinancials);
    const stockCompanyInfoRepo = AppDataSource.getRepository(StockCompanyInfo);
    const stockLeadershipRepo = AppDataSource.getRepository(StockLeadership);
    const stockShareholdersRepo = AppDataSource.getRepository(StockShareholders);
    const stockInsiderTradingRepo = AppDataSource.getRepository(StockInsiderTrading);
    const stockCompanyHistoryRepo = AppDataSource.getRepository(StockCompanyHistory);

    // Find VIC stock
    console.log('🔍 Finding VIC stock...');
    let vicStock = await stockRepo.findOne({
      where: { symbol: 'VIC' }
    });

    if (!vicStock) {
      console.log('❌ VIC stock not found. Please run stock seeding first.');
      return;
    }

    console.log(`✅ Found VIC stock with ID: ${vicStock.id}`);

    // UPDATE STOCK WITH TECHNICAL ANALYSIS FIELDS AND CASE STUDY MANAGEMENT
    console.log('📊 Updating VIC stock with technical analysis and case study management...');
    
    // VIC is a GOOD stock with annualPriceChangePercent: +25.0%
    // But it has some red flags related to real estate sector risks
    const annualPriceChangePercent = 25.0; // Positive due to strong fundamentals
    const adminReasoning = `VIC has good growth prospects (+25%/year) due to: (1) New real estate projects in major cities, (2) Government's positive housing policies, (3) International market expansion (US, Australia), (4) Diversification into other sectors (healthcare, education, technology). However, note: (1) Real estate sector is highly cyclical, (2) Dependent on interest rates and monetary policy, (3) Risks from real estate market volatility, (4) Competitive pressure from new competitors.`;
    
    await stockRepo.update(vicStock.id, {
      rsi14: 72.5,
      macdValue: 2100,
      macdSignal: 'positive',
      ma20: 43500,
      ma50: 42000,
      ma200: 38500,
      supportLevel: 42000,
      resistanceLevel: 48000,
      volatility: 22.3,
      priceTarget: 55000,
      analystConsensus: 'buy',
      marketStatus: 'open',
      nextEarningsDate: new Date('2024-03-15'),
      exDividendDate: new Date('2024-02-28'),
      dividendPaymentDate: new Date('2024-03-15'),
      annualPriceChangePercent: annualPriceChangePercent,
      adminReasoning: adminReasoning
    });
    console.log('✅ VIC stock technical analysis and case study management updated');

    // 1. SEED STOCK COMPANY INFO
    console.log('🏢 Seeding VIC company information...');
    const existingCompanyInfo = await stockCompanyInfoRepo.findOne({
      where: { stockId: vicStock.id }
    });

    if (!existingCompanyInfo) {
      const companyInfo = stockCompanyInfoRepo.create({
        stockId: vicStock.id,
        fullName: 'Vingroup Joint Stock Company',
        foundedYear: 1993,
        headquarters: '7 Bang Lang Street, Vinhomes Riverside Urban Area, Viet Hung Ward, Long Bien District, Hanoi',
        website: 'https://www.vingroup.net',
        phone: '024.7306.8686',
        taxCode: '0101247750',
        listingDate: new Date('2007-07-25'),
        charterCapital: 36666666670000, // 36,666 billion VND
        parValue: 10000, // 10,000 VND
        registrationDate: new Date('1993-08-08'),
        licensingAuthority: 'State Securities Commission',
        status: 'Normal Operation',
        isRedFlag: false,
        redFlagReason: null
      });

      await stockCompanyInfoRepo.save(companyInfo);
      console.log('✅ VIC company information seeded');
    } else {
      console.log('ℹ️ VIC company information already exists');
    }

    // 2. SEED STOCK FINANCIALS (Báo cáo tài chính)
    console.log('📊 Seeding VIC financial reports...');
    const financialsData = [
      {
        stockId: vicStock.id,
        period: 'Q4 2023',
        periodType: 'quarterly',
        revenue: 185000000000000, // 185 tỷ VND
        profit: 28500000000000, // 28.5 tỷ VND
        eps: 7777.78,
        growthPercent: 18.5,
        currentAssets: 125000000000000,
        longTermAssets: 450000000000000,
        totalAssets: 575000000000000,
        shortTermDebt: 85000000000000,
        longTermDebt: 180000000000000,
        equity: 310000000000000,
        operatingCashFlow: 35000000000000,
        investingCashFlow: -45000000000000,
        financingCashFlow: -15000000000000,
        netCashChange: -25000000000000,
        roe: 9.19,
        roa: 4.96,
        debtEquityRatio: 0.85,
        currentRatio: 1.47,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu cao (0.85), dòng tiền âm do đầu tư lớn'
      },
      {
        stockId: vicStock.id,
        period: 'Q3 2023',
        periodType: 'quarterly',
        revenue: 165000000000000,
        profit: 22500000000000,
        eps: 6133.33,
        growthPercent: 15.2,
        currentAssets: 118000000000000,
        longTermAssets: 420000000000000,
        totalAssets: 538000000000000,
        shortTermDebt: 78000000000000,
        longTermDebt: 165000000000000,
        equity: 295000000000000,
        operatingCashFlow: 28000000000000,
        investingCashFlow: -38000000000000,
        financingCashFlow: -12000000000000,
        netCashChange: -22000000000000,
        roe: 7.63,
        roa: 4.18,
        debtEquityRatio: 0.82,
        currentRatio: 1.51,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ cao, dòng tiền âm liên tục'
      },
      {
        stockId: vicStock.id,
        period: '2023',
        periodType: 'yearly',
        revenue: 680000000000000,
        profit: 95000000000000,
        eps: 25909.09,
        growthPercent: 22.8,
        currentAssets: 125000000000000,
        longTermAssets: 450000000000000,
        totalAssets: 575000000000000,
        shortTermDebt: 85000000000000,
        longTermDebt: 180000000000000,
        equity: 310000000000000,
        operatingCashFlow: 120000000000000,
        investingCashFlow: -160000000000000,
        financingCashFlow: -45000000000000,
        netCashChange: -85000000000000,
        roe: 30.65,
        roa: 16.52,
        debtEquityRatio: 0.85,
        currentRatio: 1.47,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        period: '2022',
        periodType: 'yearly',
        revenue: 554000000000000,
        profit: 72000000000000,
        eps: 19636.36,
        growthPercent: 12.5,
        currentAssets: 98000000000000,
        longTermAssets: 380000000000000,
        totalAssets: 478000000000000,
        shortTermDebt: 72000000000000,
        longTermDebt: 150000000000000,
        equity: 256000000000000,
        operatingCashFlow: 95000000000000,
        investingCashFlow: -130000000000000,
        financingCashFlow: -35000000000000,
        netCashChange: -70000000000000,
        roe: 28.13,
        roa: 15.06,
        debtEquityRatio: 0.87,
        currentRatio: 1.36,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu rất cao (0.87), rủi ro tài chính tăng'
      }
    ];

    for (const financialData of financialsData) {
      const existing = await stockFinancialsRepo.findOne({
        where: { stockId: vicStock.id, period: financialData.period }
      });
      
      if (!existing) {
        const financials = stockFinancialsRepo.create(financialData);
        await stockFinancialsRepo.save(financials);
      }
    }
    console.log('✅ VIC financial reports seeded');

    // 3. SEED LEADERSHIP (Ban lãnh đạo)
    console.log('👥 Seeding VIC leadership information...');
    const leadershipData = [
      {
        stockId: vicStock.id,
        position: 'Chủ tịch Hội đồng quản trị',
        name: 'Phạm Nhật Vượng',
        experienceYears: 30,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        position: 'Tổng Giám đốc',
        name: 'Nguyễn Việt Quang',
        experienceYears: 25,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        position: 'Phó Tổng Giám đốc',
        name: 'Lê Khắc Hiệp',
        experienceYears: 22,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        position: 'Giám đốc Tài chính',
        name: 'Trần Thị Mai Anh',
        experienceYears: 18,
        isRedFlag: true,
        redFlagReason: 'Thiếu kinh nghiệm trong quản lý nợ cao của tập đoàn bất động sản'
      },
      {
        stockId: vicStock.id,
        position: 'Giám đốc Kinh doanh',
        name: 'Vũ Thị Hương',
        experienceYears: 20,
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const leaderData of leadershipData) {
      const existing = await stockLeadershipRepo.findOne({
        where: { stockId: vicStock.id, name: leaderData.name }
      });
      
      if (!existing) {
        const leadership = stockLeadershipRepo.create(leaderData);
        await stockLeadershipRepo.save(leadership);
      }
    }
    console.log('✅ VIC leadership information seeded');

    // 4. SEED SHAREHOLDERS (Thông tin cổ đông)
    console.log('📈 Seeding VIC shareholders information...');
    const shareholdersData = [
      {
        stockId: vicStock.id,
        rank: 1,
        name: 'Công ty TNHH MTV Đầu tư và Phát triển Vingroup',
        shares: 1650000000, // 1.65 tỷ cổ phiếu
        percentage: 45.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 2,
        name: 'Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)',
        shares: 220000000, // 220 triệu cổ phiếu
        percentage: 6.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 3,
        name: 'Quỹ ETF VFMVN30',
        shares: 183333333, // 183 triệu cổ phiếu
        percentage: 5.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 4,
        name: 'Ngân hàng TMCP Á Châu (ACB)',
        shares: 146666667, // 147 triệu cổ phiếu
        percentage: 4.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 5,
        name: 'Công ty TNHH MTV Quản lý Quỹ VinaCapital',
        shares: 110000000, // 110 triệu cổ phiếu
        percentage: 3.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 6,
        name: 'Nguyễn Thị Lan',
        shares: 73333333, // 73 triệu cổ phiếu
        percentage: 2.0,
        type: 'individual',
        isRedFlag: true,
        redFlagReason: 'Cổ đông cá nhân lớn đang bán dần cổ phiếu do lo ngại về rủi ro bất động sản'
      },
      {
        stockId: vicStock.id,
        rank: 7,
        name: 'Trần Văn Minh',
        shares: 55000000, // 55 triệu cổ phiếu
        percentage: 1.5,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 8,
        name: 'Quỹ Đầu tư Dragon Capital',
        shares: 36666667, // 37 triệu cổ phiếu
        percentage: 1.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 9,
        name: 'Phạm Văn Hùng',
        shares: 27500000, // 27.5 triệu cổ phiếu
        percentage: 0.75,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vicStock.id,
        rank: 10,
        name: 'Cổ đông khác',
        shares: 1293333333, // 1.29 tỷ cổ phiếu
        percentage: 35.25,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const shareholderData of shareholdersData) {
      const existing = await stockShareholdersRepo.findOne({
        where: { stockId: vicStock.id, rank: shareholderData.rank }
      });
      
      if (!existing) {
        const shareholder = stockShareholdersRepo.create(shareholderData);
        await stockShareholdersRepo.save(shareholder);
      }
    }
    console.log('✅ VIC shareholders information seeded');

    console.log('\n🎉 VIC DETAILED SEEDING COMPLETED SUCCESSFULLY!');
    console.log('📊 Detailed data for VIC stock has been seeded:');
    console.log('   ✅ Company Information');
    console.log('   ✅ Financial Reports (4 periods)');
    console.log('   ✅ Leadership Information (5 members)');
    console.log('   ✅ Shareholders Information (10 shareholders)');
    console.log('   ✅ Case Study Management (annualPriceChangePercent: +25.0%)');
    console.log('\n🚨 Red Flags included for educational purposes:');
    console.log('   - High debt-to-equity ratio (0.85)');
    console.log('   - Negative cash flow due to heavy investments');
    console.log('   - CFO lacks experience with high-debt real estate');
    console.log('   - Large individual shareholder selling due to sector concerns');
    console.log('\n🎓 Educational Value:');
    console.log('   - Students learn about real estate sector analysis');
    console.log('   - Understanding debt management in capital-intensive industries');
    console.log('   - Balancing growth opportunities with financial risks');

  } catch (error) {
    console.error('❌ Error seeding VIC data:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seeding
seedDetailedVICData();
