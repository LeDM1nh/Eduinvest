// Mock Data Generator for Performance Charts
export interface MockPerformanceData {
  performanceMetrics: {
    totalProfit: { value: number; benchmark: number };
    roi: { value: number; benchmark: number };
    sharpeRatio: { value: number; benchmark: number };
    maxDrawdown: { value: number; benchmark: number };
    winRate: { value: number; benchmark: number };
  };
  performanceByPeriod: {
    [key: string]: {
      portfolio: number;
      benchmark: number;
    };
  };
  currentPortfolioValue: number;
  totalTrades: number;
  chartData: {
    period: '1M' | '3M' | '6M' | '1Y' | 'ALL';
    dataPoints: Array<{
      date: string;
      portfolioValue: number;
      benchmarkValue: number;
      dailyReturn: number;
      cumulativeReturn: number;
    }>;
  };
}

// Generate realistic mock data for performance analysis
export function generateMockPerformanceData(period: '1M' | '3M' | '6M' | '1Y' | 'ALL' = '1Y'): MockPerformanceData {
  const now = new Date();
  const daysBack = period === '1M' ? 30 : period === '3M' ? 90 : period === '6M' ? 180 : period === '1Y' ? 365 : 730;
  
  // Generate date range
  const dates: string[] = [];
  for (let i = daysBack; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }

  // Generate portfolio and benchmark data
  const dataPoints = dates.map((date, index) => {
    const progress = index / daysBack;
    
    // Portfolio performance with some volatility
    const baseReturn = progress * 0.15; // 15% annual return
    const volatility = (Math.random() - 0.5) * 0.02; // 2% daily volatility
    const trend = Math.sin(progress * Math.PI * 2) * 0.05; // Some cyclical pattern
    const portfolioReturn = baseReturn + volatility + trend;
    
    // Benchmark (VN-Index) performance
    const benchmarkBaseReturn = progress * 0.12; // 12% annual return
    const benchmarkVolatility = (Math.random() - 0.5) * 0.015; // 1.5% daily volatility
    const benchmarkTrend = Math.sin(progress * Math.PI * 2.1) * 0.03; // Slightly different cycle
    const benchmarkReturn = benchmarkBaseReturn + benchmarkVolatility + benchmarkTrend;
    
    // Calculate cumulative returns
    const portfolioCumulative = (1 + portfolioReturn) * 100 - 100;
    
    // Portfolio value (starting from 100M VND)
    const initialValue = 100000000;
    const portfolioValue = initialValue * (1 + portfolioReturn);
    
    // VN-Index value (starting from 1000 points)
    const initialBenchmark = 1000;
    const benchmarkValue = initialBenchmark * (1 + benchmarkReturn);
    
    return {
      date,
      portfolioValue: Math.round(portfolioValue),
      benchmarkValue: Math.round(benchmarkValue * 100) / 100,
      dailyReturn: Math.round(portfolioReturn * 10000) / 100, // Convert to percentage
      cumulativeReturn: Math.round(portfolioCumulative * 100) / 100
    };
  });

  // Calculate performance metrics
  const finalPortfolioValue = dataPoints[dataPoints.length - 1]?.portfolioValue || 100000000;
  const initialPortfolioValue = dataPoints[0]?.portfolioValue || 100000000;
  const totalReturn = (finalPortfolioValue - initialPortfolioValue) / initialPortfolioValue;
  
  const finalBenchmarkValue = dataPoints[dataPoints.length - 1]?.benchmarkValue || 1000;
  const initialBenchmarkValue = dataPoints[0]?.benchmarkValue || 1000;
  const benchmarkReturn = (finalBenchmarkValue - initialBenchmarkValue) / initialBenchmarkValue;

  // Calculate daily returns for Sharpe ratio
  const dailyReturns = dataPoints.map((point, index) => {
    if (index === 0) return 0;
    const prevValue = dataPoints[index - 1].portfolioValue;
    return (point.portfolioValue - prevValue) / prevValue;
  }).slice(1);

  const avgDailyReturn = dailyReturns.reduce((sum, ret) => sum + ret, 0) / dailyReturns.length;
  const dailyVariance = dailyReturns.reduce((sum, ret) => sum + Math.pow(ret - avgDailyReturn, 2), 0) / dailyReturns.length;
  const dailyStdDev = Math.sqrt(dailyVariance);
  const sharpeRatio = dailyStdDev > 0 ? (avgDailyReturn / dailyStdDev) * Math.sqrt(252) : 0; // Annualized

  // Calculate max drawdown
  let maxDrawdown = 0;
  let peak = initialPortfolioValue;
  dataPoints.forEach(point => {
    if (point.portfolioValue > peak) {
      peak = point.portfolioValue;
    }
    const drawdown = (peak - point.portfolioValue) / peak;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });

  // Calculate win rate
  const winningDays = dailyReturns.filter(ret => ret > 0).length;
  const winRate = dailyReturns.length > 0 ? (winningDays / dailyReturns.length) * 100 : 0;

  // Generate performance by period
  const performanceByPeriod = {
    '1M': {
      portfolio: Math.round((totalReturn * 0.25) * 10000) / 100,
      benchmark: Math.round((benchmarkReturn * 0.25) * 10000) / 100
    },
    '3M': {
      portfolio: Math.round((totalReturn * 0.5) * 10000) / 100,
      benchmark: Math.round((benchmarkReturn * 0.5) * 10000) / 100
    },
    '6M': {
      portfolio: Math.round((totalReturn * 0.75) * 10000) / 100,
      benchmark: Math.round((benchmarkReturn * 0.75) * 10000) / 100
    },
    '1Y': {
      portfolio: Math.round(totalReturn * 10000) / 100,
      benchmark: Math.round(benchmarkReturn * 10000) / 100
    }
  };

  return {
    performanceMetrics: {
      totalProfit: {
        value: Math.round((finalPortfolioValue - initialPortfolioValue) / 1000000), // In millions VND
        benchmark: Math.round((finalBenchmarkValue - initialBenchmarkValue) * 100) / 100
      },
      roi: {
        value: Math.round(totalReturn * 10000) / 100,
        benchmark: Math.round(benchmarkReturn * 10000) / 100
      },
      sharpeRatio: {
        value: Math.round(sharpeRatio * 100) / 100,
        benchmark: 1.0
      },
      maxDrawdown: {
        value: Math.round(maxDrawdown * 10000) / 100,
        benchmark: 15.0
      },
      winRate: {
        value: Math.round(winRate * 100) / 100,
        benchmark: 55.0
      }
    },
    performanceByPeriod,
    currentPortfolioValue: Math.round(finalPortfolioValue),
    totalTrades: Math.floor(Math.random() * 50) + 20, // Random between 20-70 trades
    chartData: {
      period,
      dataPoints
    }
  };
}

// Generate mock data for different analysis types
export function generateMockPsychologyData() {
  return {
    emotionalMetrics: {
      fearGreedIndex: Math.floor(Math.random() * 100),
      confidenceLevel: Math.floor(Math.random() * 100),
      riskTolerance: Math.floor(Math.random() * 100),
      decisionSpeed: Math.floor(Math.random() * 100)
    },
    tradingPatterns: {
      impulsiveTrades: Math.floor(Math.random() * 20),
      wellPlannedTrades: Math.floor(Math.random() * 30) + 20,
      emotionalTrades: Math.floor(Math.random() * 15),
      rationalTrades: Math.floor(Math.random() * 25) + 15
    },
    recommendations: [
      "Strengthen technical analysis before trading",
      "Set stop-loss to control risk",
      "Avoid trading when emotions are unstable",
      "Diversify investment portfolio to reduce risk"
    ]
  };
}

export function generateMockRedFlagsData() {
  return {
    totalRedFlags: Math.floor(Math.random() * 50) + 10,
    activeRedFlags: Math.floor(Math.random() * 20) + 5,
    acknowledgedRedFlags: Math.floor(Math.random() * 15) + 3,
    redFlagsByType: {
      financial: Math.floor(Math.random() * 10) + 2,
      news: Math.floor(Math.random() * 8) + 1,
      analyst: Math.floor(Math.random() * 6) + 1,
      leadership: Math.floor(Math.random() * 4) + 1,
      shareholder: Math.floor(Math.random() * 5) + 1,
      insiderTrading: Math.floor(Math.random() * 3) + 1
    },
    recentRedFlags: [
      {
        id: 1,
        type: 'financial',
        title: 'Q3 Profit Decrease',
        severity: 'high',
        date: '2024-01-15',
        stock: 'VIC'
      },
      {
        id: 2,
        type: 'news',
        title: 'Negative Management News',
        severity: 'medium',
        date: '2024-01-14',
        stock: 'VCB'
      }
    ]
  };
}

export function generateMockSkillsData() {
  return {
    overallScore: Math.floor(Math.random() * 40) + 60, // 60-100
    skillsBreakdown: {
      technicalAnalysis: Math.floor(Math.random() * 30) + 50,
      fundamentalAnalysis: Math.floor(Math.random() * 30) + 50,
      riskManagement: Math.floor(Math.random() * 30) + 50,
      marketTiming: Math.floor(Math.random() * 30) + 50,
      portfolioDiversification: Math.floor(Math.random() * 30) + 50
    },
    improvementAreas: [
      "Technical analysis needs improvement",
      "Risk management needs more attention",
      "Entry timing needs optimization"
    ],
    achievements: [
      "Completed 80% of basic analysis course",
      "Achieved grade A in risk management test",
      "Participated in 5 intensive workshops"
    ]
  };
}

export function generateMockRankingData() {
  return {
    currentRank: Math.floor(Math.random() * 50) + 1,
    totalStudents: 150,
    percentile: Math.floor(Math.random() * 40) + 60, // 60-100 percentile
    rankingHistory: [
      { period: '1M', rank: Math.floor(Math.random() * 50) + 1 },
      { period: '3M', rank: Math.floor(Math.random() * 50) + 1 },
      { period: '6M', rank: Math.floor(Math.random() * 50) + 1 },
      { period: '1Y', rank: Math.floor(Math.random() * 50) + 1 }
    ],
    topPerformers: [
      { name: 'John Smith', score: 95.5, profit: 25000000 },
      { name: 'Jane Doe', score: 92.3, profit: 22000000 },
      { name: 'Mike Johnson', score: 89.7, profit: 19000000 }
    ]
  };
}

export function generateMockRecommendationsData() {
  return {
    priority: 'high',
    recommendations: [
      {
        id: 1,
        category: 'Trading Strategy',
        title: 'Improve Entry Points',
        description: 'Use technical analysis to find optimal entry points',
        priority: 'high',
        estimatedImpact: 'Increase 15-20% profit',
        actionItems: [
          'Learn more about technical indicators',
          'Practice on demo account',
          'Establish clear entry rules'
        ]
      },
      {
        id: 2,
        category: 'Risk Management',
        title: 'Set Stop-Loss',
        description: 'Always set stop-loss to protect capital',
        priority: 'high',
        estimatedImpact: 'Reduce 30-40% losses',
        actionItems: [
          'Determine appropriate stop-loss level',
          'Set up automatic stop-loss',
          'Check and adjust regularly'
        ]
      },
      {
        id: 3,
        category: 'Portfolio Management',
        title: 'Diversify Portfolio',
        description: 'Diversify investments to reduce risk',
        priority: 'medium',
        estimatedImpact: 'Reduce 20-25% overall risk',
        actionItems: [
          'Allocate capital by sector',
          'Invest in different stocks',
          'Consider bond investments'
        ]
      }
    ]
  };
}

