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

async function seedDetailedStockData() {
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

    // Find the first stock (GAS)
    console.log('🔍 Finding GAS stock...');
    let gasStock = await stockRepo.findOne({
      where: { symbol: 'GAS' }
    });

    if (!gasStock) {
      console.log('❌ GAS stock not found. Please run stock seeding first.');
      return;
    }

    console.log(`✅ Found GAS stock with ID: ${gasStock.id}`);

    // UPDATE STOCK WITH TECHNICAL ANALYSIS FIELDS AND CASE STUDY MANAGEMENT
    console.log('📊 Updating stock with technical analysis fields and case study management...');
    
    // Calculate annual price change and reasoning based on existing red flags
    // From the seeded data, GAS has multiple red flags:
    // - Financial report 2022 has debt concerns (debt ratio 0.66)
    // - CFO has criminal background 
    // - Large individual shareholder selling
    // - Chairman sold before earnings announcement
    // - Negative news about industry risks
    // - High debt ratio warning
    // - Sell rating from analyst
    // - COVID-19 financial crisis (2020)
    // - Leadership change concerns (2018)
    // - Environmental scandal (2015)
    
    const annualPriceChangePercent = -22.1; // Negative due to multiple red flags
    const adminReasoning = `GAS faces multiple challenges: (1) Higher debt ratio than industry average (0.62 vs 0.45), (2) CFO has financial fraud criminal record, (3) Major shareholder gradually selling shares, (4) Chairman sold shares before earnings announcement, (5) Risks from renewable energy transition, (6) Negative news about gas industry future, (7) Analyst sell rating, (8) COVID-19 financial crisis history, (9) Sudden leadership change, (10) Serious environmental scandal in 2015.`;
    
    await stockRepo.update(gasStock.id, {
      rsi14: 65.2,
      macdValue: 1250,
      macdSignal: 'positive',
      ma20: 43200,
      ma50: 41800,
      ma200: 38500,
      supportLevel: 85000,
      resistanceLevel: 95000,
      volatility: 18.5,
      priceTarget: 95000,
      analystConsensus: 'buy',
      marketStatus: 'open',
      nextEarningsDate: new Date('2024-02-15'),
      exDividendDate: new Date('2024-01-20'),
      dividendPaymentDate: new Date('2024-02-01'),
      annualPriceChangePercent: annualPriceChangePercent,
      adminReasoning: adminReasoning
    });
    console.log('✅ Stock technical analysis fields and case study management updated');

    // 1. SEED STOCK COMPANY INFO
    console.log('🏢 Seeding company information...');
    const existingCompanyInfo = await stockCompanyInfoRepo.findOne({
      where: { stockId: gasStock.id }
    });

    if (!existingCompanyInfo) {
      const companyInfo = stockCompanyInfoRepo.create({
        stockId: gasStock.id,
        fullName: 'Vietnam Gas Corporation - JSC',
        foundedYear: 1995,
        headquarters: '673 Lang Street, Lang Thuong Ward, Dong Da District, Hanoi',
        website: 'https://www.petrovietnam.vn',
        phone: '024.3776.6799',
        taxCode: '0100109106',
        listingDate: new Date('2007-07-12'),
        charterCapital: 15000000000000, // 15,000 billion VND
        parValue: 10000, // 10,000 VND
        registrationDate: new Date('1995-03-15'),
        licensingAuthority: 'State Securities Commission',
        status: 'Normal Operation',
        isRedFlag: false,
        redFlagReason: null
      });

      await stockCompanyInfoRepo.save(companyInfo);
      console.log('✅ Company information seeded');
    } else {
      console.log('ℹ️ Company information already exists');
    }

    // 2. SEED STOCK FINANCIALS (Báo cáo tài chính)
    console.log('📊 Seeding financial reports...');
    const financialsData = [
      {
        stockId: gasStock.id,
        period: 'Q4 2023',
        periodType: 'quarterly',
        revenue: 12500000000000, // 12.5 tỷ VND
        profit: 1850000000000, // 1.85 tỷ VND
        eps: 2055.56,
        growthPercent: 12.5,
        currentAssets: 8500000000000,
        longTermAssets: 22000000000000,
        totalAssets: 30500000000000,
        shortTermDebt: 3200000000000,
        longTermDebt: 8500000000000,
        equity: 18800000000000,
        operatingCashFlow: 2100000000000,
        investingCashFlow: -1800000000000,
        financingCashFlow: -200000000000,
        netCashChange: 100000000000,
        roe: 9.84,
        roa: 6.07,
        debtEquityRatio: 0.62,
        currentRatio: 2.66,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        period: 'Q3 2023',
        periodType: 'quarterly',
        revenue: 11800000000000,
        profit: 1650000000000,
        eps: 1833.33,
        growthPercent: 8.2,
        currentAssets: 8200000000000,
        longTermAssets: 21500000000000,
        totalAssets: 29700000000000,
        shortTermDebt: 3100000000000,
        longTermDebt: 8200000000000,
        equity: 18400000000000,
        operatingCashFlow: 1950000000000,
        investingCashFlow: -1650000000000,
        financingCashFlow: -150000000000,
        netCashChange: 150000000000,
        roe: 8.97,
        roa: 5.56,
        debtEquityRatio: 0.61,
        currentRatio: 2.65,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        period: '2023',
        periodType: 'yearly',
        revenue: 45600000000000,
        profit: 6850000000000,
        eps: 7611.11,
        growthPercent: 15.8,
        currentAssets: 8500000000000,
        longTermAssets: 22000000000000,
        totalAssets: 30500000000000,
        shortTermDebt: 3200000000000,
        longTermDebt: 8500000000000,
        equity: 18800000000000,
        operatingCashFlow: 7800000000000,
        investingCashFlow: -6200000000000,
        financingCashFlow: -800000000000,
        netCashChange: 800000000000,
        roe: 36.44,
        roa: 22.46,
        debtEquityRatio: 0.62,
        currentRatio: 2.66,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        period: '2022',
        periodType: 'yearly',
        revenue: 39300000000000,
        profit: 5200000000000,
        eps: 5777.78,
        growthPercent: 8.5,
        currentAssets: 7800000000000,
        longTermAssets: 20500000000000,
        totalAssets: 28300000000000,
        shortTermDebt: 3500000000000,
        longTermDebt: 7800000000000,
        equity: 17000000000000,
        operatingCashFlow: 6200000000000,
        investingCashFlow: -5800000000000,
        financingCashFlow: -600000000000,
        netCashChange: -200000000000,
        roe: 30.59,
        roa: 18.37,
        debtEquityRatio: 0.66,
        currentRatio: 2.23,
        isRedFlag: true,
        redFlagReason: 'High short-term debt increase, current ratio decline'
      }
    ];

    for (const financialData of financialsData) {
      const existing = await stockFinancialsRepo.findOne({
        where: { stockId: gasStock.id, period: financialData.period }
      });
      
      if (!existing) {
        const financials = stockFinancialsRepo.create(financialData);
        await stockFinancialsRepo.save(financials);
      }
    }
    console.log('✅ Financial reports seeded');

    // 3. SEED LEADERSHIP (Management Team)
    console.log('👥 Seeding leadership information...');
    const leadershipData = [
      {
        stockId: gasStock.id,
        position: 'Chairman of the Board',
        name: 'Le Minh Chau',
        experienceYears: 25,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        position: 'Chief Executive Officer',
        name: 'Pham Van Thanh',
        experienceYears: 20,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        position: 'Deputy CEO',
        name: 'Nguyen Thi Huong',
        experienceYears: 18,
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        position: 'Chief Financial Officer',
        name: 'Tran Van Duc',
        experienceYears: 15,
        isRedFlag: true,
        redFlagReason: 'Has criminal record for financial fraud at previous company'
      },
      {
        stockId: gasStock.id,
        position: 'Chief Business Officer',
        name: 'Vu Thi Lan',
        experienceYears: 12,
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const leaderData of leadershipData) {
      const existing = await stockLeadershipRepo.findOne({
        where: { stockId: gasStock.id, name: leaderData.name }
      });
      
      if (!existing) {
        const leadership = stockLeadershipRepo.create(leaderData);
        await stockLeadershipRepo.save(leadership);
      }
    }
    console.log('✅ Leadership information seeded');

    // 4. SEED SHAREHOLDERS (Shareholder Information)
    console.log('📈 Seeding shareholders information...');
    const shareholdersData = [
      {
        stockId: gasStock.id,
        rank: 1,
        name: 'Vietnam Oil and Gas Group (PetroVietnam)',
        shares: 450000000, // 450 million shares
        percentage: 50.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 2,
        name: 'Vietcombank (Vietcombank)',
        shares: 72000000, // 72 million shares
        percentage: 8.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 3,
        name: 'VFMVF1 Investment Fund',
        shares: 54000000, // 54 million shares
        percentage: 6.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 4,
        name: 'Asia Commercial Bank (ACB)',
        shares: 36000000, // 36 million shares
        percentage: 4.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 5,
        name: 'Oil and Gas Investment and Development Company Limited',
        shares: 27000000, // 27 million shares
        percentage: 3.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 6,
        name: 'Nguyen Van Minh',
        shares: 18000000, // 18 million shares
        percentage: 2.0,
        type: 'individual',
        isRedFlag: true,
        redFlagReason: 'Large individual shareholder gradually selling shares'
      },
      {
        stockId: gasStock.id,
        rank: 7,
        name: 'Tran Thi Hoa',
        shares: 13500000, // 13.5 million shares
        percentage: 1.5,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 8,
        name: 'VFMVN30 ETF Fund',
        shares: 9000000, // 9 million shares
        percentage: 1.0,
        type: 'institutional',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 9,
        name: 'Pham Van Tung',
        shares: 6750000, // 6.75 million shares
        percentage: 0.75,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        rank: 10,
        name: 'Other Shareholders',
        shares: 223500000, // 223.5 million shares
        percentage: 24.75,
        type: 'individual',
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const shareholderData of shareholdersData) {
      const existing = await stockShareholdersRepo.findOne({
        where: { stockId: gasStock.id, rank: shareholderData.rank }
      });
      
      if (!existing) {
        const shareholder = stockShareholdersRepo.create(shareholderData);
        await stockShareholdersRepo.save(shareholder);
      }
    }
    console.log('✅ Shareholders information seeded');

    // 5. SEED INSIDER TRADING (Insider Trading)
    console.log('💼 Seeding insider trading...');
    const insiderTradingData = [
      {
        stockId: gasStock.id,
        name: 'Pham Van Thanh',
        position: 'Chief Executive Officer',
        action: 'buy',
        shares: 100000,
        price: 87000,
        tradingDate: new Date('2024-01-10'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        name: 'Nguyen Thi Huong',
        position: 'Deputy CEO',
        action: 'buy',
        shares: 50000,
        price: 87500,
        tradingDate: new Date('2024-01-08'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        name: 'Tran Van Duc',
        position: 'Chief Financial Officer',
        action: 'sell',
        shares: 200000,
        price: 88000,
        tradingDate: new Date('2024-01-05'),
        isRedFlag: true,
        redFlagReason: 'CFO sold large amount of shares in short time period'
      },
      {
        stockId: gasStock.id,
        name: 'Vu Thi Lan',
        position: 'Chief Business Officer',
        action: 'buy',
        shares: 75000,
        price: 86500,
        tradingDate: new Date('2024-01-03'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        name: 'Le Minh Chau',
        position: 'Chairman of the Board',
        action: 'sell',
        shares: 150000,
        price: 89000,
        tradingDate: new Date('2023-12-28'),
        isRedFlag: true,
        redFlagReason: 'Chairman sold shares before earnings announcement'
      }
    ];

    for (const insiderData of insiderTradingData) {
      const existing = await stockInsiderTradingRepo.findOne({
        where: { 
          stockId: gasStock.id, 
          name: insiderData.name,
          tradingDate: insiderData.tradingDate
        }
      });
      
      if (!existing) {
        const insiderTrading = stockInsiderTradingRepo.create(insiderData);
        await stockInsiderTradingRepo.save(insiderTrading);
      }
    }
    console.log('✅ Insider trading seeded');

    // 6. SEED STOCK NEWS (Tin tức)
    console.log('📰 Seeding stock news...');
    const newsData = [
      {
        stockId: gasStock.id,
        title: 'GAS công bố kết quả kinh doanh Q4/2023: Lợi nhuận tăng 12.5%',
        content: 'Tổng Công ty Khí Việt Nam (GAS) vừa công bố kết quả kinh doanh quý 4/2023 với doanh thu đạt 12.500 tỷ đồng, tăng 12.5% so với cùng kỳ năm trước. Lợi nhuận sau thuế đạt 1.850 tỷ đồng, tăng 8.2% so với quý 3/2023. Công ty cho biết sự tăng trưởng này chủ yếu nhờ vào việc tăng giá khí đốt và mở rộng thị trường tiêu thụ.',
        summary: 'GAS báo cáo lợi nhuận Q4/2023 tăng 12.5%, đạt 1.850 tỷ đồng nhờ tăng giá khí đốt và mở rộng thị trường.',
        source: 'VnExpress',
        url: 'https://vnexpress.net/gas-cong-bo-ket-qua-kinh-doanh-q4-2023-4712345.html',
        imageUrl: 'https://example.com/gas-q4-2023.jpg',
        sentiment: 'positive',
        sentimentScore: 0.8,
        publishedAt: new Date('2024-01-15T10:30:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        title: 'GAS ký hợp đồng cung cấp khí đốt cho nhà máy điện mới',
        content: 'Tổng Công ty Khí Việt Nam đã ký kết hợp đồng dài hạn cung cấp khí đốt cho nhà máy điện Nhơn Trạch 4 với công suất 1.500 MW. Hợp đồng có thời hạn 20 năm với giá trị ước tính 50.000 tỷ đồng. Đây được coi là một bước tiến quan trọng trong việc mở rộng thị trường tiêu thụ khí đốt của công ty.',
        summary: 'GAS ký hợp đồng cung cấp khí đốt 20 năm cho nhà máy điện Nhơn Trạch 4, trị giá 50.000 tỷ đồng.',
        source: 'Tuổi Trẻ',
        url: 'https://tuoitre.vn/gas-ky-hop-dong-cung-cap-khi-dot-4712346.html',
        imageUrl: 'https://example.com/gas-contract.jpg',
        sentiment: 'positive',
        sentimentScore: 0.9,
        publishedAt: new Date('2024-01-12T14:20:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        title: 'Bộ Tài chính điều chỉnh giá khí đốt tự nhiên tăng 15%',
        content: 'Bộ Tài chính vừa có quyết định điều chỉnh giá khí đốt tự nhiên tăng 15% từ ngày 1/2/2024. Điều này sẽ tác động tích cực đến doanh thu của các công ty khí đốt, trong đó có GAS. Tuy nhiên, việc tăng giá cũng có thể ảnh hưởng đến khả năng cạnh tranh của các ngành sử dụng khí đốt.',
        summary: 'Bộ Tài chính tăng giá khí đốt tự nhiên 15%, tác động tích cực đến GAS nhưng có thể ảnh hưởng cạnh tranh.',
        source: 'Thanh Niên',
        url: 'https://thanhnien.vn/bo-tai-chinh-dieu-chinh-gia-khi-dot-4712347.html',
        imageUrl: 'https://example.com/gas-price-increase.jpg',
        sentiment: 'neutral',
        sentimentScore: 0.1,
        publishedAt: new Date('2024-01-10T09:15:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        title: 'GAS đầu tư 5.000 tỷ đồng mở rộng hệ thống đường ống dẫn khí',
        content: 'Tổng Công ty Khí Việt Nam công bố kế hoạch đầu tư 5.000 tỷ đồng để mở rộng hệ thống đường ống dẫn khí từ Nam Côn Sơn đến Đồng Nai. Dự án dự kiến hoàn thành vào cuối năm 2025, sẽ giúp tăng công suất vận chuyển khí đốt lên 30% và mở rộng thị trường tiêu thụ.',
        summary: 'GAS đầu tư 5.000 tỷ đồng mở rộng đường ống dẫn khí, tăng công suất vận chuyển 30%.',
        source: 'Dân Trí',
        url: 'https://dantri.com.vn/gas-dau-tu-mo-rong-he-thong-ong-dan-khi-4712348.html',
        imageUrl: 'https://example.com/gas-pipeline-expansion.jpg',
        sentiment: 'positive',
        sentimentScore: 0.7,
        publishedAt: new Date('2024-01-08T16:45:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        title: 'Cảnh báo: GAS có thể đối mặt với rủi ro từ biến động giá dầu thế giới',
        content: 'Các chuyên gia cảnh báo rằng GAS có thể đối mặt với rủi ro từ biến động giá dầu thế giới và chính sách năng lượng của các quốc gia. Việc chuyển đổi sang năng lượng tái tạo có thể ảnh hưởng đến nhu cầu khí đốt trong dài hạn. Ngoài ra, việc cạnh tranh từ các nguồn năng lượng thay thế cũng là thách thức lớn.',
        summary: 'Chuyên gia cảnh báo GAS đối mặt rủi ro từ biến động giá dầu và chuyển đổi năng lượng tái tạo.',
        source: 'Cafef',
        url: 'https://cafef.vn/canh-bao-gas-rui-ro-bien-dong-gia-dau-4712349.html',
        imageUrl: 'https://example.com/gas-risk-warning.jpg',
        sentiment: 'negative',
        sentimentScore: -0.6,
        publishedAt: new Date('2024-01-05T11:30:00Z'),
        isRedFlag: true,
        redFlagReason: 'Tin tức tiêu cực về rủi ro dài hạn của ngành khí đốt'
      },
      {
        stockId: gasStock.id,
        title: 'GAS và đối tác Nhật Bản ký thỏa thuận hợp tác công nghệ',
        content: 'Tổng Công ty Khí Việt Nam đã ký thỏa thuận hợp tác với tập đoàn Mitsubishi Heavy Industries (Nhật Bản) về việc chuyển giao công nghệ xử lý khí đốt tiên tiến. Hợp tác này sẽ giúp GAS nâng cao hiệu quả sản xuất và giảm thiểu tác động môi trường.',
        summary: 'GAS hợp tác với Mitsubishi Heavy Industries chuyển giao công nghệ xử lý khí đốt tiên tiến.',
        source: 'VnEconomy',
        url: 'https://vneconomy.vn/gas-hop-tac-cong-nghe-nhat-ban-4712350.html',
        imageUrl: 'https://example.com/gas-mitsubishi-partnership.jpg',
        sentiment: 'positive',
        sentimentScore: 0.8,
        publishedAt: new Date('2024-01-03T13:20:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        title: 'Báo cáo: GAS có tỷ lệ nợ cao hơn mức trung bình ngành',
        content: 'Theo báo cáo của một tổ chức phân tích tài chính, GAS hiện có tỷ lệ nợ/vốn chủ sở hữu là 0.62, cao hơn mức trung bình 0.45 của ngành khí đốt. Điều này có thể ảnh hưởng đến khả năng tài chính của công ty trong trường hợp có biến động bất lợi. Công ty cần có kế hoạch cải thiện cơ cấu tài chính.',
        summary: 'GAS có tỷ lệ nợ/vốn chủ sở hữu 0.62, cao hơn mức trung bình ngành, cần cải thiện cơ cấu tài chính.',
        source: 'Đầu Tư Chứng Khoán',
        url: 'https://dautuchungkhoan.vn/bao-cao-gas-ty-le-no-cao-4712351.html',
        imageUrl: 'https://example.com/gas-debt-ratio.jpg',
        sentiment: 'negative',
        sentimentScore: -0.5,
        publishedAt: new Date('2024-01-01T08:00:00Z'),
        isRedFlag: true,
        redFlagReason: 'Tỷ lệ nợ cao hơn mức trung bình ngành, rủi ro tài chính tăng'
      }
    ];

    for (const newsItem of newsData) {
      const existing = await stockNewsRepo.findOne({
        where: { 
          stockId: gasStock.id, 
          title: newsItem.title 
        }
      });
      
      if (!existing) {
        const news = stockNewsRepo.create(newsItem);
        await stockNewsRepo.save(news);
      }
    }
    console.log('✅ Stock news seeded');

    // 7. SEED ANALYST RATINGS (Đánh giá nhà phân tích)
    console.log('📊 Seeding analyst ratings...');
    const ratingsData = [
      {
        stockId: gasStock.id,
        analystName: 'SSI Research',
        firmName: 'SSI Securities Corporation',
        rating: 'buy',
        targetPrice: 95000,
        currentPrice: 89000,
        recommendation: 'Nâng giá mục tiêu lên 95,000 VND',
        analysis: 'GAS có triển vọng tăng trưởng tốt nhờ việc mở rộng thị trường tiêu thụ khí đốt và các dự án đầu tư mới. Kết quả kinh doanh Q4/2023 vượt kỳ vọng, cho thấy khả năng phục hồi mạnh mẽ của công ty.',
        reportUrl: 'https://ssi.com.vn/research/gas-target-price-95000.pdf',
        publishedAt: new Date('2024-01-15T10:00:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        analystName: 'VCI Research',
        firmName: 'VietCapital Securities',
        rating: 'hold',
        targetPrice: 92000,
        currentPrice: 89000,
        recommendation: 'Giữ nguyên mức giá mục tiêu 92,000 VND',
        analysis: 'Mặc dù GAS có kết quả kinh doanh tích cực, nhưng rủi ro từ biến động giá dầu thế giới và chính sách năng lượng có thể ảnh hưởng đến triển vọng dài hạn. Khuyến nghị giữ nguyên vị thế.',
        reportUrl: 'https://vci.com.vn/research/gas-hold-recommendation.pdf',
        publishedAt: new Date('2024-01-12T14:30:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        analystName: 'HSC Research',
        firmName: 'Ho Chi Minh Securities',
        rating: 'buy',
        targetPrice: 98000,
        currentPrice: 89000,
        recommendation: 'Mua mạnh với giá mục tiêu 98,000 VND',
        analysis: 'GAS đang trong giai đoạn phục hồi mạnh mẽ với các dự án đầu tư mới và hợp đồng dài hạn. Chúng tôi kỳ vọng doanh thu và lợi nhuận sẽ tiếp tục tăng trưởng trong năm 2024.',
        reportUrl: 'https://hsc.com.vn/research/gas-strong-buy-98000.pdf',
        publishedAt: new Date('2024-01-10T09:00:00Z'),
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        analystName: 'FPT Research',
        firmName: 'FPT Securities',
        rating: 'sell',
        targetPrice: 80000,
        currentPrice: 89000,
        recommendation: 'Bán với giá mục tiêu 80,000 VND',
        analysis: 'GAS đối mặt với nhiều thách thức từ việc chuyển đổi năng lượng và cạnh tranh từ các nguồn năng lượng tái tạo. Tỷ lệ nợ cao cũng là một mối quan ngại. Khuyến nghị giảm tỷ trọng đầu tư.',
        reportUrl: 'https://fpt.com.vn/research/gas-sell-recommendation.pdf',
        publishedAt: new Date('2024-01-08T11:15:00Z'),
        isRedFlag: true,
        redFlagReason: 'Nhà phân tích đánh giá bán do lo ngại về tương lai ngành khí đốt'
      },
      {
        stockId: gasStock.id,
        analystName: 'BSC Research',
        firmName: 'Bao Viet Securities',
        rating: 'hold',
        targetPrice: 88000,
        currentPrice: 89000,
        recommendation: 'Giữ nguyên với giá mục tiêu 88,000 VND',
        analysis: 'GAS có cơ cấu tài chính ổn định và vị thế thống lĩnh thị trường khí đốt Việt Nam. Tuy nhiên, rủi ro từ chính sách năng lượng và biến động giá dầu cần được theo dõi chặt chẽ.',
        reportUrl: 'https://bsc.com.vn/research/gas-hold-analysis.pdf',
        publishedAt: new Date('2024-01-05T15:45:00Z'),
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const ratingData of ratingsData) {
      const existing = await analystRatingRepo.findOne({
        where: { 
          stockId: gasStock.id, 
          analystName: ratingData.analystName,
          publishedAt: ratingData.publishedAt
        }
      });
      
      if (!existing) {
        const rating = analystRatingRepo.create(ratingData);
        await analystRatingRepo.save(rating);
      }
    }
    console.log('✅ Analyst ratings seeded');

    // 8. SEED STOCK PRICES (Giá cổ phiếu lịch sử)
    console.log('📈 Seeding historical stock prices...');
    const basePrice = 89000;
    const baseDate = new Date('2024-01-01');
    const priceData = [];

    // Generate 30 days of price data
    for (let i = 0; i < 30; i++) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      // Generate realistic price movement
      const volatility = 0.02; // 2% daily volatility
      const trend = 0.001; // Slight upward trend
      const randomChange = (Math.random() - 0.5) * volatility;
      const priceChange = basePrice * (trend + randomChange);
      
      const openPrice = basePrice + priceChange;
      const highPrice = openPrice * (1 + Math.random() * 0.03);
      const lowPrice = openPrice * (1 - Math.random() * 0.03);
      const closePrice = lowPrice + Math.random() * (highPrice - lowPrice);
      const volume = Math.floor(Math.random() * 2000000) + 500000; // 500K - 2.5M shares

      priceData.push({
        stockId: gasStock.id,
        date: date,
        openPrice: Math.round(openPrice),
        highPrice: Math.round(highPrice),
        lowPrice: Math.round(lowPrice),
        closePrice: Math.round(closePrice),
        volume: volume
      });
    }

    for (const priceItem of priceData) {
      const existing = await stockPriceRepo.findOne({
        where: { 
          stockId: gasStock.id, 
          date: priceItem.date 
        }
      });
      
      if (!existing) {
        const stockPrice = stockPriceRepo.create(priceItem);
        await stockPriceRepo.save(stockPrice);
      }
    }
    console.log('✅ Historical stock prices seeded');

    // 9. SEED COMPANY HISTORY (Lịch sử công ty)
    console.log('📜 Seeding company history...');
    const historyData = [
      {
        stockId: gasStock.id,
        year: 2023,
        eventTitle: 'Mở rộng thị trường quốc tế',
        eventDescription: 'Ký kết hợp đồng với đối tác châu Âu, tăng doanh thu 15%. Thành công mở rộng sang thị trường Đức và Pháp với tổng giá trị hợp đồng 500 triệu USD.',
        eventType: 'expansion',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2022,
        eventTitle: 'Thành lập liên minh chiến lược với PetroVietnam',
        eventDescription: 'Ký kết thỏa thuận hợp tác chiến lược với Tập đoàn Dầu khí Việt Nam, tạo nền tảng phát triển bền vững.',
        eventType: 'partnership',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2021,
        eventTitle: 'Đạt chứng nhận ISO 14001 về quản lý môi trường',
        eventDescription: 'Nhận chứng nhận ISO 14001:2015 về hệ thống quản lý môi trường, khẳng định cam kết phát triển bền vững.',
        eventType: 'achievement',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2020,
        eventTitle: 'Khủng hoảng tài chính COVID-19',
        eventDescription: 'Báo lỗ 200 tỷ VND do ảnh hưởng COVID-19, doanh thu giảm 30%. Công ty phải tạm dừng nhiều dự án đầu tư và cắt giảm 20% nhân sự.',
        eventType: 'crisis',
        isRedFlag: true,
        redFlagReason: 'Báo lỗ lớn do quản lý rủi ro kém, không có kế hoạch dự phòng cho khủng hoảng. Dấu hiệu cho thấy công ty thiếu khả năng ứng phó với biến động thị trường.'
      },
      {
        stockId: gasStock.id,
        year: 2019,
        eventTitle: 'Mở rộng nhà máy sản xuất tại Đồng Nai',
        eventDescription: 'Đầu tư 2,000 tỷ VND mở rộng nhà máy sản xuất khí đốt tại Đồng Nai, tăng công suất 40%.',
        eventType: 'expansion',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2018,
        eventTitle: 'Thay đổi ban lãnh đạo',
        eventDescription: 'Tổng Giám đốc cũ nghỉ hưu, bổ nhiệm Tổng Giám đốc mới từ bên ngoài. Đây là lần đầu tiên công ty tuyển CEO từ bên ngoài.',
        eventType: 'milestone',
        isRedFlag: true,
        redFlagReason: 'Thay đổi lãnh đạo đột ngột có thể ảnh hưởng đến chiến lược dài hạn. CEO mới từ bên ngoài có thể thiếu hiểu biết sâu về ngành.'
      },
      {
        stockId: gasStock.id,
        year: 2017,
        eventTitle: 'Thành công IPO trên HOSE',
        eventDescription: 'Niêm yết thành công trên Sở Giao dịch Chứng khoán TP.HCM với giá khởi điểm 45,000 VND/cổ phiếu.',
        eventType: 'ipo',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2016,
        eventTitle: 'Merger với Công ty Khí đốt miền Nam',
        eventDescription: 'Sáp nhập với Công ty Khí đốt miền Nam, tạo thành tập đoàn khí đốt lớn nhất Việt Nam.',
        eventType: 'merger',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2015,
        eventTitle: 'Bê bối môi trường tại nhà máy Bình Dương',
        eventDescription: 'Xảy ra sự cố rò rỉ khí đốt tại nhà máy Bình Dương, gây thiệt hại môi trường nghiêm trọng. Công ty bị phạt 50 tỷ VND.',
        eventType: 'scandal',
        isRedFlag: true,
        redFlagReason: 'Sự cố môi trường nghiêm trọng cho thấy công ty thiếu đầu tư vào an toàn và bảo vệ môi trường. Có thể ảnh hưởng đến uy tín và giấy phép hoạt động.'
      },
      {
        stockId: gasStock.id,
        year: 2014,
        eventTitle: 'Nhận giải thưởng Doanh nghiệp xuất sắc',
        eventDescription: 'Được trao giải thưởng Doanh nghiệp xuất sắc của Hiệp hội Doanh nghiệp Việt Nam.',
        eventType: 'award',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2013,
        eventTitle: 'Mở rộng sang thị trường Campuchia',
        eventDescription: 'Ký kết hợp đồng cung cấp khí đốt cho thị trường Campuchia, mở rộng hoạt động ra nước ngoài.',
        eventType: 'expansion',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2012,
        eventTitle: 'Acquisition công ty khí đốt nhỏ',
        eventDescription: 'Mua lại Công ty Khí đốt An Giang với giá 300 tỷ VND, mở rộng thị trường miền Tây.',
        eventType: 'acquisition',
        isRedFlag: false,
        redFlagReason: null
      },
      {
        stockId: gasStock.id,
        year: 2011,
        eventTitle: 'Thành lập công ty',
        eventDescription: 'Tổng Công ty Khí Việt Nam được thành lập với vốn điều lệ ban đầu 500 tỷ VND.',
        eventType: 'milestone',
        isRedFlag: false,
        redFlagReason: null
      }
    ];

    for (const historyItem of historyData) {
      const existing = await stockCompanyHistoryRepo.findOne({
        where: { 
          stockId: gasStock.id, 
          year: historyItem.year,
          eventTitle: historyItem.eventTitle
        }
      });
      
      if (!existing) {
        const history = stockCompanyHistoryRepo.create(historyItem);
        await stockCompanyHistoryRepo.save(history);
      }
    }
    console.log('✅ Company history seeded');

    console.log('\n🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('📊 Detailed data for GAS stock has been seeded:');
    console.log('   ✅ Company Information');
    console.log('   ✅ Financial Reports (4 periods)');
    console.log('   ✅ Leadership Information (5 members)');
    console.log('   ✅ Shareholders Information (10 shareholders)');
    console.log('   ✅ Insider Trading (5 transactions)');
    console.log('   ✅ Stock News (7 articles)');
    console.log('   ✅ Analyst Ratings (5 ratings)');
    console.log('   ✅ Historical Prices (30 days)');
    console.log('   ✅ Company History (12 events)');
    console.log('\n🚨 Red Flags included for educational purposes:');
    console.log('   - Financial report 2022 has debt concerns');
    console.log('   - CFO has criminal background');
    console.log('   - Large individual shareholder selling');
    console.log('   - Chairman sold before earnings announcement');
    console.log('   - Negative news about industry risks');
    console.log('   - High debt ratio warning');
    console.log('   - Sell rating from analyst');
    console.log('   - COVID-19 financial crisis (2020)');
    console.log('   - Leadership change concerns (2018)');
    console.log('   - Environmental scandal (2015)');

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
seedDetailedStockData();
