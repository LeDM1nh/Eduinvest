const { Client } = require('pg');
const { v4: uuidv4 } = require('uuid');

async function seedStocks() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USERNAME || 'ignitech_user',
    password: process.env.DB_PASSWORD || '12345678@Abc',
    database: process.env.DB_DATABASE || 'eduinvest',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // 10 real Vietnamese stocks
    const stocks = [
      {
        symbol: 'VIC',
        name: 'Vingroup Corporation',
        currentPrice: 45000,
        changePercent: 2.5,
        changeAmount: 1100,
        volume: '15.2M',
        marketCap: 165000000000,
        peRatio: 12.5,
        pbRatio: 1.8,
        eps: 3600,
        roe: 14.2,
        sector: 'Real Estate',
        industry: 'Real Estate Development',
        exchange: 'HOSE',
        high52w: 52000,
        low52w: 38000,
        avgVolume: '12.5M',
        beta: 1.2,
        dividend: 1000,
        dividendYield: 2.2,
        sharesOutstanding: 3666666667,
        floatShares: 2200000000,
        insiderOwnership: 45.2,
        institutionalOwnership: 25.8,
      },
      {
        symbol: 'VCB',
        name: 'Vietcombank',
        currentPrice: 85000,
        changePercent: -1.2,
        changeAmount: -1030,
        volume: '8.5M',
        marketCap: 85000000000,
        peRatio: 8.2,
        pbRatio: 1.1,
        eps: 10366,
        roe: 13.4,
        sector: 'Banking',
        industry: 'Commercial Banking',
        exchange: 'HOSE',
        high52w: 95000,
        low52w: 72000,
        avgVolume: '7.2M',
        beta: 0.9,
        dividend: 2500,
        dividendYield: 2.9,
        sharesOutstanding: 1000000000,
        floatShares: 650000000,
        insiderOwnership: 65.0,
        institutionalOwnership: 15.2,
      },
      {
        symbol: 'VHM',
        name: 'Vinhomes',
        currentPrice: 32000,
        changePercent: 3.1,
        changeAmount: 960,
        volume: '12.8M',
        marketCap: 48000000000,
        peRatio: 15.2,
        pbRatio: 2.1,
        eps: 2105,
        roe: 13.8,
        sector: 'Real Estate',
        industry: 'Real Estate Development',
        exchange: 'HOSE',
        high52w: 38000,
        low52w: 28000,
        avgVolume: '10.5M',
        beta: 1.4,
        dividend: 800,
        dividendYield: 2.5,
        sharesOutstanding: 1500000000,
        floatShares: 900000000,
        insiderOwnership: 40.0,
        institutionalOwnership: 30.5,
      },
      {
        symbol: 'HPG',
        name: 'Hoa Phat Group',
        currentPrice: 28500,
        changePercent: 1.8,
        changeAmount: 500,
        volume: '25.6M',
        marketCap: 17100000000,
        peRatio: 6.8,
        pbRatio: 0.9,
        eps: 4191,
        roe: 13.2,
        sector: 'Materials',
        industry: 'Steel',
        exchange: 'HOSE',
        high52w: 32000,
        low52w: 22000,
        avgVolume: '22.1M',
        beta: 1.6,
        dividend: 1500,
        dividendYield: 5.3,
        sharesOutstanding: 600000000,
        floatShares: 480000000,
        insiderOwnership: 20.0,
        institutionalOwnership: 35.2,
      },
      {
        symbol: 'VRE',
        name: 'Vincom Retail',
        currentPrice: 18500,
        changePercent: -0.5,
        changeAmount: -95,
        volume: '5.2M',
        marketCap: 5550000000,
        peRatio: 18.5,
        pbRatio: 1.5,
        eps: 1000,
        roe: 8.1,
        sector: 'Retail',
        industry: 'Shopping Centers',
        exchange: 'HOSE',
        high52w: 22000,
        low52w: 16000,
        avgVolume: '4.8M',
        beta: 1.1,
        dividend: 400,
        dividendYield: 2.2,
        sharesOutstanding: 300000000,
        floatShares: 180000000,
        insiderOwnership: 40.0,
        institutionalOwnership: 20.0,
      },
      {
        symbol: 'MSN',
        name: 'Masan Group',
        currentPrice: 68000,
        changePercent: 0.8,
        changeAmount: 540,
        volume: '3.8M',
        marketCap: 40800000000,
        peRatio: 22.3,
        pbRatio: 2.8,
        eps: 3049,
        roe: 12.6,
        sector: 'Consumer',
        industry: 'Food & Beverage',
        exchange: 'HOSE',
        high52w: 75000,
        low52w: 58000,
        avgVolume: '3.5M',
        beta: 0.8,
        dividend: 2000,
        dividendYield: 2.9,
        sharesOutstanding: 600000000,
        floatShares: 420000000,
        insiderOwnership: 30.0,
        institutionalOwnership: 25.0,
      },
      {
        symbol: 'VNM',
        name: 'Vietnam Dairy Products Corporation',
        currentPrice: 72000,
        changePercent: 1.4,
        changeAmount: 1000,
        volume: '2.1M',
        marketCap: 43200000000,
        peRatio: 18.9,
        pbRatio: 3.2,
        eps: 3810,
        roe: 16.9,
        sector: 'Consumer',
        industry: 'Food & Beverage',
        exchange: 'HOSE',
        high52w: 80000,
        low52w: 65000,
        avgVolume: '1.9M',
        beta: 0.7,
        dividend: 3000,
        dividendYield: 4.2,
        sharesOutstanding: 600000000,
        floatShares: 450000000,
        insiderOwnership: 25.0,
        institutionalOwnership: 30.0,
      },
      {
        symbol: 'GAS',
        name: 'Vietnam Gas Corporation',
        currentPrice: 89000,
        changePercent: -2.1,
        changeAmount: -1910,
        volume: '1.5M',
        marketCap: 80100000000,
        peRatio: 14.7,
        pbRatio: 1.9,
        eps: 6054,
        roe: 12.9,
        sector: 'Energy',
        industry: 'Natural Gas',
        exchange: 'HOSE',
        high52w: 95000,
        low52w: 78000,
        avgVolume: '1.3M',
        beta: 1.0,
        dividend: 4000,
        dividendYield: 4.5,
        sharesOutstanding: 900000000,
        floatShares: 675000000,
        insiderOwnership: 25.0,
        institutionalOwnership: 35.0,
      },
      {
        symbol: 'PLX',
        name: 'Petrolimex Corporation',
        currentPrice: 15500,
        changePercent: 0.6,
        changeAmount: 90,
        volume: '18.5M',
        marketCap: 31000000000,
        peRatio: 9.2,
        pbRatio: 1.3,
        eps: 1685,
        roe: 14.1,
        sector: 'Energy',
        industry: 'Oil & Gas',
        exchange: 'HOSE',
        high52w: 18000,
        low52w: 14000,
        avgVolume: '16.2M',
        beta: 1.3,
        dividend: 800,
        dividendYield: 5.2,
        sharesOutstanding: 2000000000,
        floatShares: 1600000000,
        insiderOwnership: 20.0,
        institutionalOwnership: 40.0,
      },
      {
        symbol: 'MWG',
        name: 'Mobile World Investment Corporation',
        currentPrice: 42000,
        changePercent: -1.8,
        changeAmount: -770,
        volume: '6.8M',
        marketCap: 25200000000,
        peRatio: 16.8,
        pbRatio: 2.5,
        eps: 2500,
        roe: 14.9,
        sector: 'Retail',
        industry: 'Mobile & Electronics',
        exchange: 'HOSE',
        high52w: 48000,
        low52w: 38000,
        avgVolume: '6.1M',
        beta: 1.5,
        dividend: 1500,
        dividendYield: 3.6,
        sharesOutstanding: 600000000,
        floatShares: 480000000,
        insiderOwnership: 35.0,
        institutionalOwnership: 20.0,
      },
    ];

    // Insert stocks
    for (const stockData of stocks) {
      const stockId = uuidv4();
      
      // Calculate annual price change and reasoning based on stock characteristics
      let annualPriceChangePercent = 0;
      let adminReasoning = '';

      // Define red flag patterns and their impact on price
      const redFlagAnalysis = {
        'VIC': { change: 25.0, reason: 'New real estate projects, positive housing policies, international market expansion' },
        'VCB': { change: -8.5, reason: 'Rising bad debt risks, interest rate pressure, digital banking competition' },
        'VHM': { change: 18.2, reason: 'Positive real estate policies, successful Vinhomes Grand Park project' },
        'HPG': { change: -12.3, reason: 'Global steel prices declining, Chinese competition, rising raw material costs' },
        'VRE': { change: -15.8, reason: 'E-commerce pressure, high rental costs, declining revenue' },
        'MSN': { change: 5.5, reason: 'Agricultural market expansion, strategic partnerships with international partners' },
        'VNM': { change: 12.8, reason: 'Growing dairy market, successful new products, export expansion' },
        'GAS': { change: -22.1, reason: 'Energy transition risks, high debt ratio, negative gas industry news, CFO with criminal record, major shareholder selling' },
        'PLX': { change: -5.2, reason: 'Global oil price volatility, biofuel competition' },
        'MWG': { change: -18.7, reason: 'Fierce online competition, rising marketing costs, declining revenue' }
      };

      const analysis = redFlagAnalysis[stockData.symbol] || { change: 0, reason: 'No special information' };
      annualPriceChangePercent = analysis.change;
      adminReasoning = analysis.reason;

      const insertQuery = `
        INSERT INTO stocks (
          id, symbol, name, "currentPrice", "changePercent", "changeAmount",
          volume, "marketCap", "peRatio", "pbRatio", eps, roe,
          sector, industry, exchange, "high52w", "low52w", "avgVolume",
          beta, dividend, "dividendYield", "sharesOutstanding", "floatShares",
          "insiderOwnership", "institutionalOwnership", "isActive",
          "annualPriceChangePercent", "adminReasoning", "createdAt", "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23,
          $24, $25, $26, $27, $28, NOW(), NOW()
        )
      `;

      await client.query(insertQuery, [
        stockId,
        stockData.symbol,
        stockData.name,
        stockData.currentPrice,
        stockData.changePercent,
        stockData.changeAmount,
        stockData.volume,
        stockData.marketCap,
        stockData.peRatio,
        stockData.pbRatio,
        stockData.eps,
        stockData.roe,
        stockData.sector,
        stockData.industry,
        stockData.exchange,
        stockData.high52w,
        stockData.low52w,
        stockData.avgVolume,
        stockData.beta,
        stockData.dividend,
        stockData.dividendYield,
        stockData.sharesOutstanding,
        stockData.floatShares,
        stockData.insiderOwnership,
        stockData.institutionalOwnership,
        true,
        annualPriceChangePercent,
        adminReasoning
      ]);

      console.log(`✅ Inserted stock: ${stockData.symbol} - ${stockData.name}`);

      // Generate sample historical prices for the last 30 days
      await generateHistoricalPrices(client, stockId, stockData.currentPrice);
    }

    console.log('🎉 Stock seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding stocks:', error);
  } finally {
    await client.end();
    console.log('🔌 Database connection closed');
  }
}

async function generateHistoricalPrices(client, stockId, currentPrice) {
  const prices = [];
  let basePrice = currentPrice * 0.8; // Start 20% lower

  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // Generate random price movement
    const change = (Math.random() - 0.5) * 0.1; // ±5% daily change
    const openPrice = basePrice;
    const closePrice = openPrice * (1 + change);
    const highPrice = Math.max(openPrice, closePrice) * (1 + Math.random() * 0.02);
    const lowPrice = Math.min(openPrice, closePrice) * (1 - Math.random() * 0.02);
    const volume = Math.floor(Math.random() * 10000000) + 5000000; // 5M - 15M

    prices.push({
      stockId,
      date: date.toISOString().split('T')[0],
      openPrice,
      highPrice,
      lowPrice,
      closePrice,
      volume,
    });

    basePrice = closePrice;
  }

  // Insert historical prices
  for (const price of prices) {
    const priceId = uuidv4();
    const insertQuery = `
      INSERT INTO stock_prices (
        id, "stockId", date, "openPrice", "highPrice", "lowPrice",
        "closePrice", volume, "createdAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
    `;

    await client.query(insertQuery, [
      priceId,
      price.stockId,
      price.date,
      price.openPrice,
      price.highPrice,
      price.lowPrice,
      price.closePrice,
      price.volume,
    ]);
  }
}

seedStocks();
