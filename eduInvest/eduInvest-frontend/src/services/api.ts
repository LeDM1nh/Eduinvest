// API Base Configuration
const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api';

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  message?: string;
  error?: string;
}

// Admin Analytics Types
export interface AdminOverviewData {
  overview: {
    totalStudents: number;
    activeStudents: number;
    activeTraders: number;
    totalTrades: number;
    totalVolume: string | null;
    totalStocks: number;
    activeStocks: number;
    totalRedFlags: number;
    learningRate: number;
  };
  trends: {
    students: {
      current: number;
      previous: number;
      change: number | null;
    };
    trades: {
      current: number;
      previous: number;
      change: number | null;
    };
    volume: {
      current: string | null;
      previous: string | null;
      change: number | null;
    };
    learning: {
      current: number;
      previous: number;
      change: number | null;
    };
  };
  systemHealth: 'Good' | 'Warning' | 'Critical';
  lastUpdated: string;
}

export interface TradingActivityData {
  filters: {
    period: string;
    studentType: string;
    tradeType: string;
    dateRange: {
      start: string;
      end: string;
    };
  };
  overview: {
    totalStudents: number;
    activeTraders: number;
    newTraders: number;
    inactiveTraders: number;
  };
  tradingMetrics: {
    totalTrades: number;
    totalVolume: string | number;
    averageTradesPerStudent: number;
    averageTradeSize: number;
    mostActiveStudent: {
      name: string;
      email: string;
      totalTrades: number;
      totalVolume: number;
    };
  };
  tradingPatterns: {
    hourlyDistribution: {
      hour: number;
      tradeCount: number;
      uniqueTraders: number;
    }[];
    dailyDistribution: {
      day: string;
      tradeCount: number;
      uniqueTraders: number;
    }[];
    monthlyTrend: {
      month: string;
      newTraders: number;
      activeTraders: number;
      totalTrades: number;
    }[];
  };
  volumeByPeriod: {
    date: string;
    volume: string | number;
    trades: number;
  }[];
  engagementMetrics: {
    highlyEngaged: number;
    moderatelyEngaged: number;
    lowEngaged: number;
    inactive: number;
    totalActiveStudents: number;
    averageTradesPerActiveStudent: number;
    averageVolumePerActiveStudent: number;
  };
  topTradingStudents: {
    name: string;
    email: string;
    totalTrades: number;
    totalVolume: number;
    winRate: number;
    totalProfit: number;
    lastTradeDate: string;
  }[];
  charts?: {
    weeklyTrend: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    };
    monthlyTrend: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    };
  };
}

export interface PerformanceData {
  performanceOverview: {
    averageWinRate: number;
    averageROI: number;
    totalProfit: number;
    totalLoss: number;
    netProfit: number;
  };
  performanceDistribution: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  topPerformers: {
    name: string;
    email: string;
    totalTrades: number;
    winRate: number;
    totalProfit: number;
    roi: number;
    bestStock: {
      symbol: string;
      profit: number;
    };
  }[];
  strugglingStudents: {
    name: string;
    email: string;
    totalTrades: number;
    winRate: number;
    totalLoss: number;
    redFlagsCount: number;
    lastActive: string;
    needsAttention: boolean;
  }[];
  performanceByExperience: {
    beginner: {
      count: number;
      averageWinRate: number;
      averageTrades: number;
      commonMistakes: string[];
    };
    intermediate: {
      count: number;
      averageWinRate: number;
      averageTrades: number;
      commonMistakes: string[];
    };
    advanced: {
      count: number;
      averageWinRate: number;
      averageTrades: number;
      commonMistakes: string[];
    };
  };
  charts: {
    performanceDistribution: {
      labels: string[];
      datasets: {
        data: number[];
        backgroundColor: string[];
      }[];
    };
    performanceComparison: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    };
  };
}

export interface LearningData {
  filters: {
    period: string;
    redFlagType: string;
    learningStatus: string;
    dateRange: {
      start: string;
      end: string;
    };
  };
  redFlagsOverview: {
    totalRedFlags: number;
    activeRedFlags: number;
    acknowledgedRedFlags: number;
    dismissedRedFlags: number;
    redFlagsByType: {
      financial: number;
      news: number;
      analyst: number;
      leadership: number;
      shareholder: number;
      insiderTrading: number;
    };
    averageRedFlagsPerStudent: number;
    learningRate: number;
  };
  learningEffectiveness: {
    studentsWithRedFlags: number;
    studentsLearningFromRedFlags: number;
    averageLearningTime: number;
    improvementRate: number;
    topLearningStudents: {
      userId: string;
      name: string;
      email: string;
      redFlagsCount: number;
      acknowledgedCount: number;
      learningRate: number;
      improvement: number;
    }[];
  };
  redFlagsByStock: {
    stockId: string;
    stockSymbol: string;
    stockName: string;
    redFlagsCount: number;
    affectedStudents: number;
    learningRate: number;
    mostCommonType: string;
  }[];
  learningTimeline: {
    month: string;
    redFlagsGenerated: number;
    redFlagsAcknowledged: number;
    newStudents: number;
    learningRate: number;
  }[];
  learningPatterns: {
    pattern: string;
    description: string;
    recommendation: string;
    severity: string;
  }[];
  studentLearningProgress: {
    userId: string;
    name: string;
    email: string;
    totalRedFlags: number;
    acknowledgedRedFlags: number;
    dismissedRedFlags: number;
    learningRate: number;
    improvement: number;
    lastActivity: string;
    redFlagsByType: {
      financial: number;
      news: number;
      analyst: number;
      leadership: number;
      shareholder: number;
      insider_trading: number;
    };
  }[];
  learningRecommendations: {
    priority: string;
    category: string;
    title: string;
    description: string;
    actionItems: string[];
    estimatedTime: string;
    difficulty: string;
  }[];
  charts?: {
    redFlagDistribution: {
      labels: string[];
      datasets: {
        data: number[];
        backgroundColor: string[];
      }[];
    };
    learningTimeline: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    };
  };
}

export interface PopularStocksData {
  stockOverview: {
    totalStocks: number;
    tradedStocks: number;
    popularStocks: number;
    trendingStocks: number;
  };
  mostTradedStocks: {
    stockId: string;
    symbol: string;
    name: string;
    sector: string;
    totalTrades: number;
    uniqueTraders: number;
    totalVolume: string | number;
    averagePrice: number | null;
    lastTradeDate: string;
    popularityScore: number;
  }[];
  trendingStocks: {
    stockId: string;
    symbol: string;
    name: string;
    currentTrades: number;
    previousTrades: number;
    growthRate: number;
    newTraders: number;
    reason: string;
  }[];
  stockPerformanceForStudents: {
    stockId: string;
    symbol: string;
    name: string;
    totalStudents: number;
    winningStudents: number;
    losingStudents: number;
    winRate: number;
    averageProfit: number;
    averageLoss: number;
    redFlagsCount: number;
    learningValue: number;
  }[];
  sectorAnalysis: {
    sector: string;
    stockCount: number;
    totalTrades: number;
    uniqueTraders: number;
    averageWinRate: number;
    mostPopularStock: {
      symbol: string;
      name: string;
      trades: number;
    };
    learningOpportunities: string[];
  }[];
  charts: {
    sectorDistribution: {
      labels: string[];
      datasets: {
        data: number[];
        backgroundColor: string[];
      }[];
    };
    stockPerformance: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    };
  };
}

// Stock Types
export interface Stock {
  id: string;
  symbol: string;
  name: string;
  currentPrice: string;
  changePercent: string;
  changeAmount: string;
  volume: string;
  marketCap: string;
  peRatio: string;
  pbRatio: string;
  eps: string;
  roe: string;
  sector: string;
  industry: string;
  exchange: string;
  high52w: string;
  low52w: string;
  avgVolume: string;
  beta: string;
  dividend: string;
  dividendYield: string;
  sharesOutstanding: string;
  floatShares: string;
  insiderOwnership: string;
  institutionalOwnership: string;
  isActive: boolean;
  // New fields for enhanced overview
  rsi14?: string | null;
  macdValue?: string | null;
  macdSignal?: string | null;
  ma20?: string | null;
  ma50?: string | null;
  ma200?: string | null;
  supportLevel?: string | null;
  resistanceLevel?: string | null;
  volatility?: string | null;
  priceTarget?: string | null;
  analystConsensus?: string | null;
  marketStatus?: string | null;
  nextEarningsDate?: string | null;
  exDividendDate?: string | null;
  dividendPaymentDate?: string | null;
  annualPriceChangePercent: string;
  adminReasoning: string;
  createdAt: string;
  updatedAt: string;
}

// Company Info Types
export interface CompanyHistory {
  id: string;
  year: number;
  event_title: string;
  event_description: string;
  event_type: string;
  is_red_flag: boolean;
  red_flag_reason?: string;
  created_at: string;
}

export interface CompanyLeadership {
  id: string;
  position: string;
  name: string;
  experience_years: number;
  is_red_flag: boolean;
  red_flag_reason?: string;
  created_at: string;
}

// Financials Types
export interface FinancialData {
  id: string;
  period: string;
  period_type: string;
  revenue: number;
  profit: number;
  eps: number;
  growth_percent: number;
  current_assets: number;
  long_term_assets: number;
  total_assets: number;
  short_term_debt: number;
  long_term_debt: number;
  equity: number;
  operating_cash_flow: number;
  investing_cash_flow: number;
  financing_cash_flow: number;
  net_cash_change: number;
  roe: number;
  roa: number;
  debt_equity_ratio: number;
  current_ratio: number;
  is_red_flag: boolean;
  red_flag_reason?: string;
  created_at: string;
}

// Shareholders Types
export interface ShareholderData {
  id: string;
  rank: number;
  name: string;
  shares: number;
  percentage: number;
  type: 'institutional' | 'individual';
  is_red_flag: boolean;
  red_flag_reason?: string;
  created_at: string;
}

export interface CompanyInfo {
  id: string;
  full_name: string;
  founded_year: number;
  headquarters: string;
  website: string;
  phone: string;
  tax_code: string;
  listing_date: string;
  charter_capital: number;
  par_value: number;
  registration_date: string;
  licensingAuthority: string;
  status: string;
  is_red_flag: boolean;
  red_flag_reason?: string;
  created_at: string;
  history?: CompanyHistory[];
  leadership?: CompanyLeadership[];
}

export interface StockPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockNews {
  id: number;
  stockId: number;
  title: string;
  content: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  impact: 'high' | 'medium' | 'low';
}

export interface AnalystRating {
  id: string;
  analystName: string;
  firmName: string;
  rating: 'buy' | 'hold' | 'sell';
  targetPrice: number;
  currentPrice: number;
  recommendation: string;
  analysis: string;
  reportUrl: string;
  publishedAt: string;
  createdAt: string;
}

// Stock Configuration Types
export interface StockConfigurationData {
  stock: {
    id: string;
    symbol: string;
    name: string;
    currentPrice: number;
    sector: string;
    industry: string;
  };
  configuration: {
    news: { total: number; redFlags: number; positive: number };
    analystRatings: { total: number; redFlags: number; positive: number };
    financials: { total: number; redFlags: number; positive: number };
    leadership: { total: number; redFlags: number; positive: number };
    shareholders: { total: number; redFlags: number; positive: number };
    insiderTrading: { total: number; redFlags: number; positive: number };
    companyHistory: { total: number; redFlags: number; positive: number };
  };
  summary: {
    totalConfigurations: number;
    totalRedFlags: number;
    totalPositive: number;
  };
}

// Stock Shareholder Types
export interface StockShareholder {
  id: string;
  stockId: string;
  rank: number;
  name: string;
  shares: string;
  percentage: string;
  type: 'institutional' | 'individual';
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

export interface StockShareholdersQueryParams {
  search?: string;
  type?: 'institutional' | 'individual';
  isRedFlag?: boolean;
  page?: number;
  limit?: number;
}

// Stock Insider Trading Types
export interface StockInsiderTrading {
  id: string;
  stockId: string;
  name: string;
  position: string;
  action: 'buy' | 'sell';
  shares: string;
  price: string;
  tradingDate: string;
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

export interface StockInsiderTradingQueryParams {
  search?: string;
  action?: 'buy' | 'sell';
  isRedFlag?: boolean;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Stock Company History Types
export interface StockCompanyHistory {
  id: string;
  stockId: string;
  year: number;
  eventTitle: string;
  eventDescription?: string;
  eventType: 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal';
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

export interface StockCompanyHistoryQueryParams {
  search?: string;
  eventType?: 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal';
  isRedFlag?: boolean;
  startYear?: number;
  endYear?: number;
  page?: number;
  limit?: number;
}

// Portfolio Types
export interface PortfolioItem {
  stockId: string;
  symbol: string;
  name: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  totalInvestment: number;
  currentValue: number;
  profitLoss: number;
  profitPercent: number;
}

export interface PortfolioData {
  data: PortfolioItem[];
  summary: {
    totalInvestment: number;
    totalValue: number;
    totalProfit: number;
    profitPercent: number;
  };
}

export interface PortfolioStatistics {
  totalValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  todayProfitLoss: number;
  todayProfitLossPercent: number;
  bestPerformer: {
    stock: Stock;
    profitLossPercent: number;
  };
  worstPerformer: {
    stock: Stock;
    profitLossPercent: number;
  };
  totalTrades: number;
  successfulTrades: number;
  winRate: number;
}

// Transaction Types (Legacy - for buy/sell operations)
export interface BuySellTransaction {
  id: number;
  userId: number;
  stockId: number;
  stock: Stock;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  totalAmount: number;
  fees: number;
  status: 'pending' | 'completed' | 'cancelled' | 'failed';
  executedAt: string;
  createdAt: string;
  notes?: string;
}

// Balance Types
export interface UserBalance {
  cashBalance: number;
  totalAssets: number;
  initialCapital: number;
  totalProfit: number;
  profitPercent: number;
  portfolioValue: number;
}

// Trading History Types
export interface Transaction {
  id?: string;
  transactionId?: string;
  stockId: string;
  stockSymbol: string;
  stockName?: string;
  transactionType?: 'buy' | 'sell';
  quantity: number;
  price: number;
  totalAmount: number;
  tradingFee: number;
  netAmount: number;
  transactionDate?: string;
  status: 'completed' | 'pending' | 'failed';
  message?: string;
}

export interface TradingHistoryResponse {
  data: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Market Overview Types
export interface MarketOverview {
  totalStocks: number;
  totalMarketCap: number;
  marketChange: number;
  marketChangePercent: number;
  volume: number;
  gainers: number;
  losers: number;
  unchanged: number;
  topGainers: Stock[];
  topLosers: Stock[];
  mostActive: Stock[];
}

export interface SectorPerformance {
  sector: string;
  change: number;
  changePercent: number;
  marketCap: number;
  volume: number;
  stocks: Stock[];
}

// Performance Types
export interface PerformanceData {
  date: string;
  value: number;
  profitLoss: number;
  profitLossPercent: number;
}

export interface RiskAnalysis {
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  beta: number;
  correlation: { [key: string]: number };
  riskScore: number;
  recommendations: string[];
}

// User Profile Types
export interface UserProfile {
  id: number;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  birthday?: string;
  avatar?: string;
  role: 'admin' | 'student';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Authentication Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  phone?: string;
  birthday?: number;
}

// Student Management Types
export interface Student {
  id: string;
  email: string;
  name: string;
  phone: string;
  birthday: string;
  address: string;
  role: string;
  status: string;
  created_at: string;
  updated_at: string;
  statistics?: {
    total_investments: number;
    total_amount: number;
    current_balance: number;
    last_login: string | null;
  };
}

export interface StudentListResponse {
  students: Student[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface StudentStatistics {
  total_students: number;
  active_students: number;
  inactive_students: number;
  pending_students: number;
  new_students_this_month: number;
  students_by_status: {
    active: number;
    inactive: number;
    pending: number;
  };
}

export interface CreateStudentRequest {
  email: string;
  name: string;
  phone?: string;
  birthday?: string;
  address?: string;
  status?: string;
}

export interface UpdateStudentRequest {
  name?: string;
  phone?: string;
  birthday?: string;
  address?: string;
  status?: string;
}

export interface UpdateStudentStatusRequest {
  status: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    role: 'admin' | 'student';
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// Trading Types
export interface BuyStockRequest {
  stockId: string; // UUID string
  quantity: number;
  orderType: 'market' | 'limit';
  price?: number; // Optional, if not provided, use current market price
}

export interface SellStockRequest {
  stockId: string;
  quantity: number;
  price?: number; // Optional, if not provided, use current market price
  orderType: 'market' | 'limit';
}

// API Service Class
class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('access_token');
    
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    
    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      defaultHeaders.Authorization = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      
      if (!response.ok) {
        
        // Log response body for 401 errors
        if (response.status === 401) {
          const responseText = await response.text();
          console.log('401 Error Response Body:', responseText);
        }
        
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Check if response has content
      const contentType = response.headers.get('content-type');
      
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }

      const text = await response.text();
      
      if (!text) {
        throw new Error('Empty response');
      }

      const data = JSON.parse(text);
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Stock Management APIs
  async getStocks(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sector?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<ApiResponse<PaginatedResponse<Stock>>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    const response = await this.request<any>(`/stocks${queryString ? `?${queryString}` : ''}`);
    
    
    // Backend returns {data: [...], pagination: {...}} directly
    // We need to return this structure as the data field of ApiResponse
    if (response.data && response.data.data && response.data.pagination) {
      return {
        success: true,
        data: response.data  // This is {data: [...], pagination: {...}}
      };
    }
    
    // If response.data is the array directly (without pagination wrapper)
    if (response.data && Array.isArray(response.data)) {
      return {
        success: true,
        data: {
          data: response.data,
          pagination: { page: 1, limit: 100, total: response.data.length, totalPages: 1 }
        }
      };
    }
    
    // Fallback if structure is different
    return {
      success: true,
      data: {
        data: response.data?.data || [],
        pagination: response.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
      }
    };
  }

  async getStock(stockId: string): Promise<ApiResponse<Stock>> {
    const response = await this.request<any>(`/stocks/${stockId}`);
    
    if (response.success && response.data) {
      // Return data as-is since API already returns camelCase
      return {
        success: true,
        data: response.data,
        message: response.message
      };
    }
    
    return response;
  }

  async getStockPrices(
    stockId: string,
    params?: {
      from?: string;
      to?: string;
      period?: 'daily' | 'weekly' | 'monthly';
      limit?: number;
    }
  ): Promise<ApiResponse<StockPrice[]>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    return this.request<StockPrice[]>(`/stocks/${stockId}/prices${queryString ? `?${queryString}` : ''}`);
  }


  async getStockRatings(stockId: string): Promise<ApiResponse<{ data: AnalystRating[]; pagination: any }>> {
    return this.request<{ data: AnalystRating[]; pagination: any }>(`/stocks/${stockId}/ratings`);
  }

  async getStockTechnicalAnalysis(stockId: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/stocks/${stockId}/technical-analysis`);
  }

  // Company Info APIs
  async getCompanyInfo(
    stockId: string, 
    options?: {
      includeRedFlags?: boolean;
      includeHistory?: boolean;
      historyLimit?: number;
      includeLeadership?: boolean;
      leadershipLimit?: number;
    }
  ): Promise<ApiResponse<CompanyInfo>> {
    const queryParams = new URLSearchParams();
    if (options) {
      if (options.includeRedFlags !== undefined) {
        queryParams.append('includeRedFlags', options.includeRedFlags.toString());
      }
      if (options.includeHistory !== undefined) {
        queryParams.append('includeHistory', options.includeHistory.toString());
      }
      if (options.historyLimit !== undefined) {
        queryParams.append('historyLimit', options.historyLimit.toString());
      }
      if (options.includeLeadership !== undefined) {
        queryParams.append('includeLeadership', options.includeLeadership.toString());
      }
      if (options.leadershipLimit !== undefined) {
        queryParams.append('leadershipLimit', options.leadershipLimit.toString());
      }
    }
    
    const queryString = queryParams.toString();
    const url = `/stocks/${stockId}/company-info${queryString ? `?${queryString}` : ''}`;
    
    return this.request<CompanyInfo>(url);
  }

  // Financials APIs
  async getFinancials(
    stockId: string,
    options?: {
      limit?: number;
      offset?: number;
      periodType?: 'quarterly' | 'yearly';
      period?: string;
      sortOrder?: 'asc' | 'desc';
      includeRedFlags?: boolean;
    }
  ): Promise<ApiResponse<{ data: FinancialData[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (options) {
      if (options.limit !== undefined) {
        queryParams.append('limit', options.limit.toString());
      }
      if (options.offset !== undefined) {
        queryParams.append('offset', options.offset.toString());
      }
      if (options.periodType) {
        queryParams.append('periodType', options.periodType);
      }
      if (options.period) {
        queryParams.append('period', options.period);
      }
      if (options.sortOrder) {
        queryParams.append('sortOrder', options.sortOrder);
      }
      if (options.includeRedFlags !== undefined) {
        queryParams.append('includeRedFlags', options.includeRedFlags.toString());
      }
    }
    
    const queryString = queryParams.toString();
    const url = `/stocks/${stockId}/financials${queryString ? `?${queryString}` : ''}`;
    
    return this.request<{ data: FinancialData[]; pagination: any }>(url);
  }

  // Shareholders APIs
  async getShareholders(
    stockId: string,
    options?: {
      limit?: number;
      offset?: number;
      type?: 'institutional' | 'individual';
      minRank?: number;
      maxRank?: number;
      search?: string;
      sortOrder?: 'asc' | 'desc';
      includeRedFlags?: boolean;
    }
  ): Promise<ApiResponse<{ data: ShareholderData[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (options) {
      if (options.limit !== undefined) {
        queryParams.append('limit', options.limit.toString());
      }
      if (options.offset !== undefined) {
        queryParams.append('offset', options.offset.toString());
      }
      if (options.type) {
        queryParams.append('type', options.type);
      }
      if (options.minRank !== undefined) {
        queryParams.append('minRank', options.minRank.toString());
      }
      if (options.maxRank !== undefined) {
        queryParams.append('maxRank', options.maxRank.toString());
      }
      if (options.search) {
        queryParams.append('search', options.search);
      }
      if (options.sortOrder) {
        queryParams.append('sortOrder', options.sortOrder);
      }
      if (options.includeRedFlags !== undefined) {
        queryParams.append('includeRedFlags', options.includeRedFlags.toString());
      }
    }
    
    const queryString = queryParams.toString();
    const url = `/stocks/${stockId}/shareholders${queryString ? `?${queryString}` : ''}`;
    
    return this.request<{ data: ShareholderData[]; pagination: any }>(url);
  }

  // Portfolio Management APIs
  async getPortfolio(): Promise<ApiResponse<PortfolioData | PortfolioItem[]>> {
    const response = await this.request<any>('/portfolio');
    
    // Map backend response to frontend format
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data // Return the full response with data and summary
      };
    }
    
    // If response doesn't have success field, it means backend returned data directly
    if (response.data) {
      return {
        success: true,
        data: response.data
      };
    }
    
    return response;
  }

  async getPortfolioStatistics(): Promise<ApiResponse<PortfolioStatistics>> {
    const response = await this.request<any>('/portfolio/statistics');
    
    // Map backend response to frontend format
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data
      };
    }
    
    // If response doesn't have success field, it means backend returned data directly
    if (response.data) {
      return {
        success: true,
        data: response.data
      };
    }
    
    return response;
  }

  async getPortfolioPerformance(params?: {
    period?: '1m' | '3m' | '6m' | '1y' | 'max';
  }): Promise<ApiResponse<PerformanceData[]>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    return this.request<PerformanceData[]>(`/portfolio/performance${queryString ? `?${queryString}` : ''}`);
  }

  async getPortfolioRiskAnalysis(): Promise<ApiResponse<RiskAnalysis>> {
    return this.request<RiskAnalysis>('/portfolio/risk-analysis');
  }

  // Trading APIs
  async buyStock(data: BuyStockRequest): Promise<ApiResponse<Transaction>> {
    console.log('🛒 API buyStock called with data:', data);
    console.log('🛒 API buyStock endpoint: /trading/buy');
    
    const result = await this.request<Transaction>('/trading/buy', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    console.log('🛒 API buyStock result:', result);
    return result;
  }

  async sellStock(data: SellStockRequest): Promise<ApiResponse<Transaction>> {
    return this.request<Transaction>('/trading/sell', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }


  // Balance APIs
  async getBalance(): Promise<ApiResponse<UserBalance>> {
    const response = await this.request<any>('/balance');
    
    // Map backend response to frontend format
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data
      };
    }
    
    // If response doesn't have success field, it means backend returned data directly
    if (response.data) {
      return {
        success: true,
        data: response.data
      };
    }
    
    return response;
  }

  // Market Overview APIs
  async getMarketOverview(): Promise<ApiResponse<MarketOverview>> {
    return this.request<MarketOverview>('/market/overview');
  }

  async getSectorPerformance(): Promise<ApiResponse<SectorPerformance[]>> {
    return this.request<SectorPerformance[]>('/market/sectors');
  }

  // Real-time Data APIs
  async getRealTimePrices(symbols?: string[]): Promise<ApiResponse<{ [symbol: string]: StockPrice }>> {
    const queryString = symbols ? `?symbols=${symbols.join(',')}` : '';
    return this.request<{ [symbol: string]: StockPrice }>(`/stocks/real-time-prices${queryString}`);
  }

  // Authentication APIs
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    
    // API trả về trực tiếp LoginResponse, không wrapped trong ApiResponse
    return response.data || response;
  }

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // User Profile APIs
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>('/profile');
  }

  async updateProfile(data: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(data: ChangePasswordRequest): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/profile/password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Trading History API
  async getTradingHistory(params?: {
    page?: number;
    limit?: number;
    type?: 'buy' | 'sell';
    stockSymbol?: string;
    from?: string;
    to?: string;
  }): Promise<ApiResponse<TradingHistoryResponse>> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.type) queryParams.append('type', params.type);
    if (params?.stockSymbol) queryParams.append('stockSymbol', params.stockSymbol);
    if (params?.from) queryParams.append('from', params.from);
    if (params?.to) queryParams.append('to', params.to);

    const url = `/trading/history${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await this.request<any>(url);
    
    // Backend returns {data: [...], pagination: {...}} directly
    // We need to return this structure as the data field of ApiResponse
    if (response.data && response.data.data && response.data.pagination) {
      return {
        success: true,
        data: response.data  // This is {data: [...], pagination: {...}}
      };
    }
    
    // If response.data is the array directly (without pagination wrapper)
    if (response.data && Array.isArray(response.data)) {
      return {
        success: true,
        data: {
          data: response.data,
          pagination: { page: 1, limit: 100, total: response.data.length, totalPages: 1 }
        }
      };
    }
    
    // Fallback if structure is different
    return {
      success: true,
      data: {
        data: response.data?.data || [],
        pagination: response.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
      }
    };
  }

  // Utility methods
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  setUser(user: LoginResponse['user']) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getUser(): LoginResponse['user'] | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  // Student Management APIs
  async getStudents(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sort?: string;
    order?: string;
  }): Promise<ApiResponse<StudentListResponse>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.sort) queryParams.append('sort', params.sort);
    if (params?.order) queryParams.append('order', params.order);
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/students?${queryString}` : '/admin/students';
    return this.request<StudentListResponse>(url);
  }

  async getStudent(id: string): Promise<ApiResponse<Student>> {
    return this.request<Student>(`/admin/students/${id}`);
  }

  async createStudent(data: CreateStudentRequest): Promise<ApiResponse<Student>> {
    return this.request<Student>('/admin/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id: string, data: UpdateStudentRequest): Promise<ApiResponse<Student>> {
    return this.request<Student>(`/admin/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/admin/students/${id}`, {
      method: 'DELETE'
    });
  }

  async updateStudentStatus(id: string, data: UpdateStudentStatusRequest): Promise<ApiResponse<Student>> {
    return this.request<Student>(`/admin/students/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getStudentStatistics(): Promise<ApiResponse<StudentStatistics>> {
    return this.request<StudentStatistics>('/admin/students/statistics');
  }

  // Admin Stock Management APIs
  async getAdminStocks(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sector?: string;
    exchange?: string;
    isActive?: boolean;
    sort?: string;
    order?: string;
  }): Promise<ApiResponse<{
    stocks: Stock[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
  }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sector) queryParams.append('sector', params.sector);
    if (params?.exchange) queryParams.append('exchange', params.exchange);
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());
    if (params?.sort) queryParams.append('sort', params.sort);
    if (params?.order) queryParams.append('order', params.order);
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks?${queryString}` : '/admin/stocks';
    return this.request<{
      stocks: Stock[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
      };
    }>(url);
  }

  async createStock(data: {
    symbol: string;
    name: string;
    currentPrice: number;
    changePercent?: number;
    changeAmount?: number;
    volume: string;
    marketCap: number;
    peRatio?: number;
    pbRatio?: number;
    eps?: number;
    roe?: number;
    beta?: number;
    dividend?: number;
    dividendYield?: number;
    sharesOutstanding: number;
    floatShares: number;
    insiderOwnership?: number;
    institutionalOwnership?: number;
    sector: string;
    industry: string;
    exchange: string;
    high52w?: number;
    low52w?: number;
    avgVolume: string;
    isActive: boolean;
  }): Promise<ApiResponse<Stock>> {
    return this.request<Stock>('/admin/stocks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Analysis & Evaluation APIs
  async getPerformanceAnalysis(params?: {
    period?: string;
    benchmark?: string;
    includeChartData?: boolean;
    chartPeriod?: string;
    granularity?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.benchmark) queryString.append('benchmark', params.benchmark);
    if (params?.includeChartData !== undefined) queryString.append('includeChartData', params.includeChartData.toString());
    if (params?.chartPeriod) queryString.append('chartPeriod', params.chartPeriod);
    if (params?.granularity) queryString.append('granularity', params.granularity);
    
    return this.request<any>(`/analysis/performance${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  async getPsychologyAnalysis(params?: {
    period?: string;
    analysisType?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.analysisType) queryString.append('analysisType', params.analysisType);
    
    return this.request<any>(`/analysis/psychology${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  async getRedFlagsAnalysis(params?: {
    period?: string;
    status?: string;
    category?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.status) queryString.append('status', params.status);
    if (params?.category) queryString.append('category', params.category);
    
    return this.request<any>(`/analysis/red-flags${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  async getSkillsAnalysis(params?: {
    period?: string;
    skillType?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.skillType) queryString.append('skillType', params.skillType);
    
    return this.request<any>(`/analysis/skills${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  async getRankingAnalysis(params?: {
    period?: string;
    benchmark?: string;
    category?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.benchmark) queryString.append('benchmark', params.benchmark);
    if (params?.category) queryString.append('category', params.category);
    
    return this.request<any>(`/analysis/ranking${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  async getRecommendationsAnalysis(params?: {
    period?: string;
    priority?: string;
    category?: string;
  }): Promise<ApiResponse<any>> {
    const queryString = new URLSearchParams();
    if (params?.period) queryString.append('period', params.period);
    if (params?.priority) queryString.append('priority', params.priority);
    if (params?.category) queryString.append('category', params.category);
    
    return this.request<any>(`/analysis/recommendations${queryString.toString() ? `?${queryString.toString()}` : ''}`);
  }

  // Admin Analytics APIs
  async getAdminOverview(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
  }): Promise<ApiResponse<AdminOverviewData>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.period) queryParams.append('period', params.period);
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/analytics/overview?${queryString}` : '/admin/analytics/overview';
    return this.request<AdminOverviewData>(url);
  }

  async getTradingActivity(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
    studentType?: string;
    tradeType?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<TradingActivityData>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.period) queryParams.append('period', params.period);
    if (params?.studentType) queryParams.append('studentType', params.studentType);
    if (params?.tradeType) queryParams.append('tradeType', params.tradeType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/analytics/trading-activity?${queryString}` : '/admin/analytics/trading-activity';
    return this.request<TradingActivityData>(url);
  }

  async getPerformanceData(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
    benchmark?: string;
    performanceType?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PerformanceData>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.period) queryParams.append('period', params.period);
    if (params?.benchmark) queryParams.append('benchmark', params.benchmark);
    if (params?.performanceType) queryParams.append('performanceType', params.performanceType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/analytics/performance?${queryString}` : '/admin/analytics/performance';
    return this.request<PerformanceData>(url);
  }

  async getLearningData(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
    redFlagType?: string;
    learningStatus?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<LearningData>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.period) queryParams.append('period', params.period);
    if (params?.redFlagType) queryParams.append('redFlagType', params.redFlagType);
    if (params?.learningStatus) queryParams.append('learningStatus', params.learningStatus);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/analytics/learning?${queryString}` : '/admin/analytics/learning';
    return this.request<LearningData>(url);
  }

  async getPopularStocksData(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
    sector?: string;
    sortBy?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PopularStocksData>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.period) queryParams.append('period', params.period);
    if (params?.sector) queryParams.append('sector', params.sector);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/analytics/popular-stocks?${queryString}` : '/admin/analytics/popular-stocks';
    return this.request<PopularStocksData>(url);
  }

  // Stock Configuration APIs
  async getStockConfiguration(stockId: string): Promise<ApiResponse<{
    stock: {
      id: string;
      symbol: string;
      name: string;
      currentPrice: number;
      sector: string;
      industry: string;
    };
    configuration: {
      news: { total: number; redFlags: number; positive: number; };
      analystRatings: { total: number; redFlags: number; positive: number; };
      financials: { total: number; redFlags: number; positive: number; };
      leadership: { total: number; redFlags: number; positive: number; };
      shareholders: { total: number; redFlags: number; positive: number; };
      insiderTrading: { total: number; redFlags: number; positive: number; };
      companyHistory: { total: number; redFlags: number; positive: number; };
    };
    summary: {
      totalConfigurations: number;
      totalRedFlags: number;
      totalPositive: number;
    };
  }>> {
    return this.request(`/admin/stocks/${stockId}/configuration`);
  }

  // Stock News APIs
  async getStockNews(stockId: string, params?: {
    search?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    isRedFlag?: boolean;
    source?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sentiment) queryParams.append('sentiment', params.sentiment);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.source) queryParams.append('source', params.source);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/news?${queryString}` : `/admin/stocks/${stockId}/news`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockNews(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/news`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockNews(stockId: string, newsId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/news/${newsId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockNews(stockId: string, newsId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/news/${newsId}`, {
      method: 'DELETE',
    });
  }

  // Analyst Ratings APIs
  async getStockAnalystRatings(stockId: string, params?: {
    search?: string;
    rating?: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';
    isRedFlag?: boolean;
    analystName?: string;
    firmName?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{
    data: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.rating) queryParams.append('rating', params.rating);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.analystName) queryParams.append('analystName', params.analystName);
    if (params?.firmName) queryParams.append('firmName', params.firmName);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/analyst-ratings?${queryString}` : `/admin/stocks/${stockId}/analyst-ratings`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockAnalystRating(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/analyst-ratings`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockAnalystRating(stockId: string, ratingId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/analyst-ratings/${ratingId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockAnalystRating(stockId: string, ratingId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/analyst-ratings/${ratingId}`, {
      method: 'DELETE',
    });
  }

  // Financials APIs
  async getStockFinancials(stockId: string, params?: {
    period?: string;
    periodType?: 'quarterly' | 'yearly';
    isRedFlag?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.period) queryParams.append('period', params.period);
    if (params?.periodType) queryParams.append('periodType', params.periodType);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/financials?${queryString}` : `/admin/stocks/${stockId}/financials`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockFinancial(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/financials`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockFinancial(stockId: string, financialId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/financials/${financialId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockFinancial(stockId: string, financialId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/financials/${financialId}`, {
      method: 'DELETE',
    });
  }

  // Leadership APIs
  async getStockLeadership(stockId: string, params?: {
    search?: string;
    position?: string;
    isRedFlag?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.position) queryParams.append('position', params.position);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/leadership?${queryString}` : `/admin/stocks/${stockId}/leadership`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockLeadership(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/leadership`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockLeadership(stockId: string, leadershipId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/leadership/${leadershipId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockLeadership(stockId: string, leadershipId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/leadership/${leadershipId}`, {
      method: 'DELETE',
    });
  }

  // Shareholders APIs
  async getStockShareholders(stockId: string, params?: {
    search?: string;
    type?: 'institutional' | 'individual';
    isRedFlag?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/shareholders?${queryString}` : `/admin/stocks/${stockId}/shareholders`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockShareholder(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/shareholders`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockShareholder(stockId: string, shareholderId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/shareholders/${shareholderId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockShareholder(stockId: string, shareholderId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/shareholders/${shareholderId}`, {
      method: 'DELETE',
    });
  }

  // Insider Trading APIs
  async getStockInsiderTrading(stockId: string, params?: {
    search?: string;
    action?: 'buy' | 'sell';
    isRedFlag?: boolean;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.action) queryParams.append('action', params.action);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/insider-trading?${queryString}` : `/admin/stocks/${stockId}/insider-trading`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockInsiderTrading(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/insider-trading`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockInsiderTrading(stockId: string, tradingId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/insider-trading/${tradingId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockInsiderTrading(stockId: string, tradingId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/insider-trading/${tradingId}`, {
      method: 'DELETE',
    });
  }

  // Company History APIs
  async getStockCompanyHistory(stockId: string, params?: {
    search?: string;
    eventType?: 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal';
    isRedFlag?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.eventType) queryParams.append('eventType', params.eventType);
    if (params?.isRedFlag !== undefined) queryParams.append('isRedFlag', params.isRedFlag.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    const url = queryString ? `/admin/stocks/${stockId}/company-history?${queryString}` : `/admin/stocks/${stockId}/company-history`;
    return this.request(url) as Promise<ApiResponse<{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }>>;
  }

  async createStockCompanyHistory(stockId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/company-history`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStockCompanyHistory(stockId: string, historyId: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/company-history/${historyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStockCompanyHistory(stockId: string, historyId: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/stocks/${stockId}/company-history/${historyId}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;