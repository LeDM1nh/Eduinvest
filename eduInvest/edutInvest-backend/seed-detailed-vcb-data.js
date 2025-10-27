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
const { StockCompanyInfo } = require('./dist/src/stock/entities/stock-company-info.entity.js');
const { StockLeadership } = require('./dist/src/stock/entities/stock-leadership.entity.js');
const { StockShareholders } = require('./dist/src/stock/entities/stock-shareholders.entity.js');
const { StockInsiderTrading } = require('./dist/src/stock/entities/stock-insider-trading.entity.js');
const { StockCompanyHistory } = require('./dist/src/stock/entities/stock-company-history.entity.js');
const { LearningRecord } = require('./dist/stock/entities/learning-record.entity.js');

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

async function seedDetailedVCBData() {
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

    // Find VCB stock
    console.log('🔍 Finding VCB stock...');
    let vcbStock = await stockRepo.findOne({
      where: { symbol: 'VCB' }
    });

    if (!vcbStock) {
      console.log('❌ VCB stock not found. Please run stock seeding first.');
      return;
    }

    console.log(`✅ Found VCB stock with ID: ${vcbStock.id}`);

    // UPDATE STOCK WITH TECHNICAL ANALYSIS FIELDS AND CASE STUDY MANAGEMENT
    console.log('📊 Updating VCB stock with technical analysis and case study management...');
    
    // VCB is a BAD stock with annualPriceChangePercent: -8.5%
    // Due to banking sector risks and NPL concerns
    const annualPriceChangePercent = -8.5; // Negative due to banking sector challenges
    const adminReasoning = `VCB faces challenges (-8.5%/year) due to: (1) High non-performing loan (NPL) ratio in banking sector, (2) Interest rate pressure from tight monetary policy, (3) Fierce competition from new digital banks, (4) Risks from real estate loans, (5) Basel III compliance pressure, (6) Slowing credit growth, (7) Rising capital costs, (8) Liquidity risk in volatile interest rate environment.`;
    
    await stockRepo.update(vcbStock.id, {
      rsi14: 35.2,
      macdValue: -850,
      macdSignal: 'negative',
      ma20: 82000,
      ma50: 85000,
      ma200: 88000,
      supportLevel: 78000,
      resistanceLevel: 88000,
      volatility: 15.8,
      priceTarget: 78000,
      analystConsensus: 'hold',
      marketStatus: 'open',
      nextEarningsDate: new Date('2024-03-20'),
      exDividendDate: new Date('2024-02-15'),
      dividendPaymentDate: new Date('2024-03-01'),
      annualPriceChangePercent: annualPriceChangePercent,
      adminReasoning: adminReasoning
    });
    console.log('✅ VCB stock technical analysis and case study management updated');

    // 1. SEED STOCK COMPANY INFO
    console.log('🏢 Seeding VCB company information...');
    const existingCompanyInfo = await stockCompanyInfoRepo.findOne({
      where: { stockId: vcbStock.id }
    });

    if (!existingCompanyInfo) {
      const companyInfo = stockCompanyInfoRepo.create({
        stockId: vcbStock.id,
        fullName: 'Vietcombank Commercial Joint Stock Bank',
        foundedYear: 1963,
        headquarters: '198 Tran Quang Khai, Tan Dinh Ward, District 1, Ho Chi Minh City',
        website: 'https://www.vietcombank.com.vn',
        phone: '028.3822.8822',
        taxCode: '0100109106',
        listingDate: new Date('2009-06-26'),
        charterCapital: 47058823530000, // 47,058 billion VND
        parValue: 10000, // 10,000 VND
        registrationDate: new Date('1963-04-01'),
        licensingAuthority: 'State Bank of Vietnam',
        status: 'Normal Operation',
        isRedFlag: false,
        redFlagReason: null
      });

      await stockCompanyInfoRepo.save(companyInfo);
      console.log('✅ VCB company information seeded');
    } else {
      console.log('ℹ️ VCB company information already exists');
    }

    // 2. SEED STOCK FINANCIALS (Báo cáo tài chính)
    console.log('📊 Seeding VCB financial reports...');
    const financialsData = [
      {
        stockId: vcbStock.id,
        period: 'Q4 2023',
        periodType: 'quarterly',
        revenue: 45000000000000, // 45 tỷ VND
        profit: 8500000000000, // 8.5 tỷ VND
        eps: 1808.51,
        growthPercent: -5.2,
        currentAssets: 1200000000000000,
        longTermAssets: 800000000000000,
        totalAssets: 2000000000000000,
        shortTermDebt: 1800000000000000,
        longTermDebt: 150000000000000,
        equity: 50000000000000,
        operatingCashFlow: 12000000000000,
        investingCashFlow: -8000000000000,
        financingCashFlow: -2000000000000,
        netCashChange: 2000000000000,
        roe: 17.0,
        roa: 0.425,
        debtEquityRatio: 39.0,
        currentRatio: 0.67,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu cực cao (39.0), tỷ lệ thanh toán hiện hành thấp (0.67)'
      },
      {
        stockId: vcbStock.id,
        period: 'Q3 2023',
        periodType: 'quarterly',
        revenue: 46500000000000,
        profit: 9200000000000,
        eps: 1957.45,
        growthPercent: -2.8,
        currentAssets: 1150000000000000,
        longTermAssets: 780000000000000,
        totalAssets: 1930000000000000,
        shortTermDebt: 1720000000000000,
        longTermDebt: 140000000000000,
        equity: 47000000000000,
        operatingCashFlow: 11000000000000,
        investingCashFlow: -7500000000000,
        financingCashFlow: -1800000000000,
        netCashChange: 1700000000000,
        roe: 19.57,
        roa: 0.477,
        debtEquityRatio: 39.57,
        currentRatio: 0.67,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu rất cao, áp lực thanh khoản tăng'
      },
      {
        stockId: vcbStock.id,
        period: '2023',
        periodType: 'yearly',
        revenue: 180000000000000,
        profit: 35000000000000,
        eps: 7446.81,
        growthPercent: -8.5,
        currentAssets: 1200000000000000,
        longTermAssets: 800000000000000,
        totalAssets: 2000000000000000,
        shortTermDebt: 1800000000000000,
        longTermDebt: 150000000000000,
        equity: 50000000000000,
        operatingCashFlow: 45000000000000,
        investingCashFlow: -30000000000000,
        financingCashFlow: -8000000000000,
        netCashChange: 7000000000000,
        roe: 70.0,
        roa: 1.75,
        debtEquityRatio: 39.0,
        currentRatio: 0.67,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu cực cao, rủi ro thanh khoản nghiêm trọng'
      },
      {
        stockId: vcbStock.id,
        period: '2022',
        periodType: 'yearly',
        revenue: 196500000000000,
        profit: 38200000000000,
        eps: 8127.66,
        growthPercent: 12.3,
        currentAssets: 1100000000000000,
        longTermAssets: 750000000000000,
        totalAssets: 1850000000000000,
        shortTermDebt: 1650000000000000,
        longTermDebt: 135000000000000,
        equity: 65000000000000,
        operatingCashFlow: 48000000000000,
        investingCashFlow: -32000000000000,
        financingCashFlow: -9000000000000,
        netCashChange: 7000000000000,
        roe: 58.77,
        roa: 2.06,
        debtEquityRatio: 27.46,
        currentRatio: 0.67,
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu cao, tỷ lệ thanh toán hiện hành thấp'
      }
    ];

    for (const financialData of financialsData) {
      const existing = await stockFinancialsRepo.findOne({
        where: { stockId: vcbStock.id, period: financialData.period }
      });
      
      if (!existing) {
        const financials = stockFinancialsRepo.create(financialData);
        await stockFinancialsRepo.save(financials);
      }
    }
    console.log('✅ VCB financial reports seeded');

    // 3. SEED LEADERSHIP (Ban lãnh đạo)
    console.log('👥 Seeding VCB leadership information...');
    const leadershipData = [
      {
        stockId: vcbStock.id,
        position: 'Chủ tịch Hội đồng quản trị',
        name: 'Phạm Quang Dũng',
        experienceYears: 35,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        position: 'Tổng Giám đốc',
        name: 'Nguyễn Thanh Tùng',
        experienceYears: 30,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        position: 'Phó Tổng Giám đốc',
        name: 'Trần Thị Hương',
        experienceYears: 25,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        position: 'Giám đốc Tài chính',
        name: 'Lê Văn Minh',
        experienceYears: 20,
        isRedFlag: true,
        redFlagReason: 'Thiếu kinh nghiệm trong quản lý rủi ro tín dụng và thanh khoản trong bối cảnh khó khăn'
      },
      {
        stockId: vcbStock.id,
        position: 'Giám đốc Rủi ro',
        name: 'Phạm Thị Lan',
        experienceYears: 18,
        isRedFlag: true,
        redFlagReason: 'Không có kinh nghiệm đủ để xử lý tình huống NPL tăng cao và áp lực thanh khoản'
      }
    ];

    for (const leaderData of leadershipData) {
      const existing = await stockLeadershipRepo.findOne({
        where: { stockId: vcbStock.id, name: leaderData.name }
      });
      
      if (!existing) {
        const leadership = stockLeadershipRepo.create(leaderData);
        await stockLeadershipRepo.save(leadership);
      }
    }
    console.log('✅ VCB leadership information seeded');

    // 4. SEED SHAREHOLDERS (Thông tin cổ đông)
    console.log('📈 Seeding VCB shareholders information...');
    const shareholdersData = [
      {
        stockId: vcbStock.id,
        rank: 1,
        name: 'Ngân hàng Nhà nước Việt Nam',
        shares: 650000000, // 650 triệu cổ phiếu
        percentage: 65.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 2,
        name: 'Ngân hàng TMCP Á Châu (ACB)',
        shares: 70000000, // 70 triệu cổ phiếu
        percentage: 7.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 3,
        name: 'Quỹ ETF VFMVN30',
        shares: 50000000, // 50 triệu cổ phiếu
        percentage: 5.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 4,
        name: 'Công ty TNHH MTV Quản lý Quỹ Dragon Capital',
        shares: 35000000, // 35 triệu cổ phiếu
        percentage: 3.5,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 5,
        name: 'Ngân hàng TMCP Sài Gòn (SCB)',
        shares: 25000000, // 25 triệu cổ phiếu
        percentage: 2.5,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 6,
        name: 'Nguyễn Văn Hùng',
        shares: 20000000, // 20 triệu cổ phiếu
        percentage: 2.0,
        type: 'individual',
        isRedFlag: true,
        redFlagReason: 'Cổ đông cá nhân lớn đang bán dần cổ phiếu do lo ngại về tình hình ngành ngân hàng'
      },
      {
        stockId: vcbStock.id,
        rank: 7,
        name: 'Trần Thị Minh',
        shares: 15000000, // 15 triệu cổ phiếu
        percentage: 1.5,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 8,
        name: 'Quỹ Đầu tư VinaCapital',
        shares: 10000000, // 10 triệu cổ phiếu
        percentage: 1.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 9,
        name: 'Phạm Văn Tùng',
        shares: 7500000, // 7.5 triệu cổ phiếu
        percentage: 0.75,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: vcbStock.id,
        rank: 10,
        name: 'Cổ đông khác',
        shares: 112500000, // 112.5 triệu cổ phiếu
        percentage: 11.25,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const shareholderData of shareholdersData) {
      const existing = await stockShareholdersRepo.findOne({
        where: { stockId: vcbStock.id, rank: shareholderData.rank }
      });
      
      if (!existing) {
        const shareholder = stockShareholdersRepo.create(shareholderData);
        await stockShareholdersRepo.save(shareholder);
      }
    }
    console.log('✅ VCB shareholders information seeded');

    console.log('\n🎉 VCB DETAILED SEEDING COMPLETED SUCCESSFULLY!');
    console.log('📊 Detailed data for VCB stock has been seeded:');
    console.log('   ✅ Company Information');
    console.log('   ✅ Financial Reports (4 periods)');
    console.log('   ✅ Leadership Information (5 members)');
    console.log('   ✅ Shareholders Information (10 shareholders)');
    console.log('   ✅ Case Study Management (annualPriceChangePercent: -8.5%)');
    console.log('\n🚨 Red Flags included for educational purposes:');
    console.log('   - Extremely high debt-to-equity ratio (39.0)');
    console.log('   - Low current ratio (0.67) indicating liquidity risk');
    console.log('   - CFO lacks experience with credit and liquidity risk management');
    console.log('   - Risk Director lacks experience with high NPL situations');
    console.log('   - Large individual shareholder selling due to banking sector concerns');
    console.log('\n🎓 Educational Value:');
    console.log('   - Students learn about banking sector analysis');
    console.log('   - Understanding NPL risks and liquidity management');
    console.log('   - Analyzing regulatory pressures (Basel III)');
    console.log('   - Risk management in financial institutions');

  } catch (error) {
    console.error('❌ Error seeding VCB data:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seeding
seedDetailedVCBData();
