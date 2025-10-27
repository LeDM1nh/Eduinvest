export interface PerformanceChartData {
  // Portfolio value data over time
  portfolioValue: {
    date: string;        // Format: "YYYY-MM-DD"
    value: number;       // Portfolio value (VND)
    investedAmount: number; // Amount invested (VND)
    profit: number;      // Profit (VND)
    profitPercent: number; // Profit (%)
  }[];
  
  // Benchmark data (VN-Index) over time
  benchmarkValue: {
    date: string;        // Format: "YYYY-MM-DD"
    value: number;       // VN-Index value
    change: number;      // Point change
    changePercent: number; // Change (%)
  }[];
  
  // Daily returns data
  dailyReturns: {
    date: string;        // Format: "YYYY-MM-DD"
    return: number;      // Daily return (%)
    volume: number;      // Trading volume
    trades: number;      // Number of trades
  }[];
  
  // Return distribution data
  returnDistribution: {
    range: string;       // Example: "-5% to -3%", "-3% to -1%", etc.
    count: number;       // Number of days in this range
    percentage: number;  // Percentage
  }[];
  
  // Comparison data with other periods
  periodComparison: {
    period: string;      // "1M", "3M", "6M", "1Y", "YTD"
    portfolioReturn: number;  // Portfolio return (%)
    benchmarkReturn: number;  // VN-Index return (%)
    outperformance: number;   // Outperformance (+/- %)
  }[];
}

export interface PerformanceAnalysisParams {
  period?: string;           // "1M", "3M", "6M", "1Y", "ALL"
  benchmark?: string;        // "VN-INDEX", "VN30", "HNX-INDEX"
  includeChartData?: boolean; // true/false - whether to include chart data
  chartPeriod?: string;      // "1M", "3M", "6M", "1Y" - chart data period
  granularity?: string;      // "daily", "weekly", "monthly" - data granularity
}

export interface PerformanceAnalysisResponse {
  // Current data (unchanged)
  performanceMetrics: {
    totalProfit: { value: number; percentage: number; trend: string };
    roi: { value: number; benchmark: number; outperformance: boolean };
    sharpeRatio: { value: number; interpretation: string };
    maxDrawdown: { value: number; period: string };
    winRate: { value: number; winningTrades: number; totalTrades: number };
  };
  
  performanceByPeriod: {
    daily: { profit: number; trades: number };
    weekly: { profit: number; trades: number };
    monthly: { profit: number; trades: number };
    yearly: { profit: number; trades: number };
  };
  
  currentPortfolioValue: number;
  totalTrades: number;
  
  // New data for charts
  chartData?: PerformanceChartData;
  
  // Metadata
  lastUpdated: string;
  dataRange: {
    startDate: string;
    endDate: string;
    totalDays: number;
  };
}
