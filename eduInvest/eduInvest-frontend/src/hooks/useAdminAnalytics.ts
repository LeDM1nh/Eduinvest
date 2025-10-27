import { useState, useEffect, useCallback, useRef } from 'react';
import { apiService } from '../services/api';
import type { 
  AdminOverviewData, 
  TradingActivityData, 
  PerformanceData, 
  LearningData, 
  PopularStocksData 
} from '../services/api';

// API functions using real service
const fetchOverviewData = async () => {
  try {
    const response = await apiService.getAdminOverview();
    // API service returns data directly, wrap it in success format
    return {
      success: true,
      data: response.data || response
    };
  } catch (error) {
    console.error('Error fetching overview data:', error);
    throw error;
  }
};

const fetchTradingActivityData = async (params?: any) => {
  try {
    const response = await apiService.getTradingActivity(params);
    return {
      success: true,
      data: response.data || response
    };
  } catch (error) {
    console.error('Error fetching trading activity data:', error);
    throw error;
  }
};

const fetchPerformanceData = async (params?: any) => {
  try {
    const response = await apiService.getPerformanceData(params);
    return {
      success: true,
      data: response.data || response
    };
  } catch (error) {
    console.error('Error fetching performance data:', error);
    throw error;
  }
};

const fetchLearningData = async (params?: any) => {
  try {
    const response = await apiService.getLearningData(params);
    return {
      success: true,
      data: response.data || response
    };
  } catch (error) {
    console.error('Error fetching learning data:', error);
    throw error;
  }
};

const fetchPopularStocksData = async (params?: any) => {
  try {
    const response = await apiService.getPopularStocksData(params);
    return {
      success: true,
      data: response.data || response
    };
  } catch (error) {
    console.error('Error fetching popular stocks data:', error);
    throw error;
  }
};

// Fallback mock data for development
const getMockOverviewData = () => ({
  success: true,
  data: {
    overview: {
      totalStudents: 1247,
      activeStudents: 892,
      activeTraders: 756,
      totalTrades: 15847,
      totalVolume: '2.4T VND',
      totalStocks: 500,
      activeStocks: 450,
      totalRedFlags: 234,
      learningRate: 68.5
    },
    trends: {
      students: {
        current: 1247,
        previous: 1084,
        change: 15
      },
      trades: {
        current: 15847,
        previous: 12890,
        change: 23
      },
      volume: {
        current: '2.4T VND',
        previous: '2.1T VND',
        change: 14
      },
      learning: {
        current: 68.5,
        previous: 62.3,
        change: 10
      }
    },
    systemHealth: 'Good' as const,
    lastUpdated: new Date().toISOString()
  }
});

const getMockTradingActivityData = () => ({
  success: true,
  data: {
    overview: {
      totalStudents: 1247,
      activeTraders: 892,
      newTraders: 45,
      inactiveTraders: 355
    },
    tradingMetrics: {
      totalTrades: 15847,
      totalVolume: 2400000000000,
      averageTradesPerStudent: 12.7,
      averageTradeSize: 151000000,
      mostActiveStudent: {
        name: 'John Smith',
        email: 'johnsmith@email.com',
        totalTrades: 45,
        totalVolume: 125000000
      }
    },
    tradingPatterns: {
      hourlyDistribution: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        tradeCount: Math.floor(Math.random() * 50) + 10,
        uniqueTraders: Math.floor(Math.random() * 30) + 5
      })),
      dailyDistribution: [
        { day: 'Monday', tradeCount: 120, uniqueTraders: 85 },
        { day: 'Tuesday', tradeCount: 135, uniqueTraders: 92 },
        { day: 'Wednesday', tradeCount: 98, uniqueTraders: 78 },
        { day: 'Thursday', tradeCount: 156, uniqueTraders: 105 },
        { day: 'Friday', tradeCount: 142, uniqueTraders: 98 },
        { day: 'Saturday', tradeCount: 89, uniqueTraders: 65 },
        { day: 'Sunday', tradeCount: 67, uniqueTraders: 45 }
      ],
      monthlyTrend: Array.from({ length: 12 }, (_, i) => ({
        month: `Month ${i + 1}`,
        newTraders: Math.floor(Math.random() * 50) + 20,
        activeTraders: Math.floor(Math.random() * 100) + 200,
        totalTrades: Math.floor(Math.random() * 2000) + 1000
      }))
    },
    topTradingStudents: [
      {
        name: 'John Smith',
        email: 'johnsmith@email.com',
        totalTrades: 45,
        totalVolume: 125000000,
        winRate: 68.5,
        totalProfit: 2500000,
        lastTradeDate: '2024-01-15 14:30'
      },
      {
        name: 'Jane Doe',
        email: 'janedoe@email.com',
        totalTrades: 38,
        totalVolume: 98000000,
        winRate: 72.1,
        totalProfit: 1800000,
        lastTradeDate: '2024-01-14 16:45'
      }
    ],
    charts: {
      weeklyTrend: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Buy Orders',
            data: [12, 19, 3, 5, 2, 3, 7],
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)'
          }
        ]
      },
      monthlyTrend: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
          {
            label: 'Total Trades',
            data: [1200, 1350, 980, 1560, 1420, 1890],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)'
          }
        ]
      }
    }
  }
});

const getMockPerformanceData = () => ({
  success: true,
  data: {
    date: new Date().toISOString(),
    value: 1000000,
    profitLoss: 50000,
    profitLossPercent: 5.0,
    performanceOverview: {
      averageWinRate: 65.2,
      averageROI: 12.8,
      totalProfit: 4500000000,
      totalLoss: 1200000000,
      netProfit: 3300000000
    },
    performanceDistribution: {
      excellent: 156,
      good: 234,
      average: 445,
      poor: 89
    },
    topPerformers: [
      {
        name: 'John Smith',
        email: 'johnsmith@email.com',
        totalTrades: 45,
        winRate: 85.2,
        totalProfit: 2500000,
        roi: 28.5,
        bestStock: {
          symbol: 'VIC',
          profit: 850000
        }
      }
    ],
    strugglingStudents: [
      {
        name: 'Mike Johnson',
        email: 'mikejohnson@email.com',
        totalTrades: 12,
        winRate: 25.0,
        totalLoss: 500000,
        redFlagsCount: 8,
        lastActive: '2024-01-10',
        needsAttention: true
      }
    ],
    performanceByExperience: {
      beginner: {
        count: 234,
        averageWinRate: 45.2,
        averageTrades: 8.5,
        commonMistakes: ['FOMO', 'Panic selling', 'Over-leveraging']
      },
      intermediate: {
        count: 445,
        averageWinRate: 62.1,
        averageTrades: 15.3,
        commonMistakes: ['Revenge trading', 'Overtrading']
      },
      advanced: {
        count: 156,
        averageWinRate: 78.9,
        averageTrades: 25.7,
        commonMistakes: ['Overconfidence', 'Position sizing']
      }
    },
    charts: {
      performanceDistribution: {
        labels: ['Excellent', 'Good', 'Average', 'Poor'],
        datasets: [{
          data: [156, 234, 445, 89],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']
        }]
      },
      performanceComparison: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
          {
            label: 'Average Win Rate',
            data: [62.1, 64.3, 65.8, 66.2, 65.9, 65.2],
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)'
          }
        ]
      }
    }
  }
});

const getMockLearningData = () => ({
  success: true,
  data: {
    redFlagsOverview: {
      totalRedFlags: 1247,
      activeRedFlags: 892,
      acknowledgedRedFlags: 234,
      dismissedRedFlags: 121,
      redFlagsByType: {
        financial: 456,
        news: 234,
        analyst: 189,
        leadership: 156,
        shareholder: 123,
        insiderTrading: 89
      },
      averageRedFlagsPerStudent: 3.2,
      learningRate: 68.5
    },
    learningEffectiveness: {
      studentsWithRedFlags: 892,
      studentsLearningFromRedFlags: 612,
      averageLearningTime: 2.5,
      improvementRate: 15.3,
      topLearningStudents: [
        {
          name: 'Nguyễn Văn A',
          email: 'nguyenvana@email.com',
          redFlagsCount: 8,
          acknowledgedCount: 6,
          learningRate: 85.2,
          improvement: 23.5
        }
      ]
    },
    redFlagsByStock: [
      {
        stockSymbol: 'VIC',
        stockName: 'Vingroup',
        redFlagsCount: 45,
        affectedStudents: 123,
        learningRate: 72.1,
        mostCommonType: 'financial'
      }
    ],
    learningTimeline: Array.from({ length: 6 }, (_, i) => ({
      month: `Month ${i + 1}`,
      redFlagsGenerated: Math.floor(Math.random() * 200) + 100,
      redFlagsAcknowledged: Math.floor(Math.random() * 150) + 50,
      newStudents: Math.floor(Math.random() * 50) + 20,
      learningRate: Math.floor(Math.random() * 30) + 50
    })),
    charts: {
      redFlagDistribution: {
        labels: ['Financial', 'News', 'Analyst', 'Leadership', 'Shareholder', 'Insider Trading'],
        datasets: [{
          data: [456, 234, 189, 156, 123, 89],
          backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#06b6d4', '#84cc16']
        }]
      },
      learningTimeline: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
          {
            label: 'Red Flags Generated',
            data: [120, 150, 98, 180, 165, 200],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)'
          },
          {
            label: 'Red Flags Learned',
            data: [85, 120, 70, 135, 125, 150],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)'
          }
        ]
      }
    }
  }
});

const getMockPopularStocksData = () => ({
  success: true,
  data: {
    stockOverview: {
      totalStocks: 500,
      tradedStocks: 234,
      popularStocks: 45,
      trendingStocks: 12
    },
    mostTradedStocks: [
      {
        stockId: '1',
        symbol: 'VIC',
        name: 'Vingroup',
        sector: 'Real Estate',
        totalTrades: 1247,
        uniqueTraders: 234,
        totalVolume: 45000000000,
        averagePrice: 85000,
        lastTradeDate: '2024-01-15 14:30',
        popularityScore: 95.2
      }
    ],
    trendingStocks: [
      {
        stockId: '1',
        symbol: 'VIC',
        name: 'Vingroup',
        currentTrades: 45,
        previousTrades: 32,
        growthRate: 40.6,
        newTraders: 12,
        reason: 'Positive news about new project'
      }
    ],
    stockPerformanceForStudents: [
      {
        stockId: '1',
        symbol: 'VIC',
        name: 'Vingroup',
        totalStudents: 234,
        winningStudents: 156,
        losingStudents: 78,
        winRate: 66.7,
        averageProfit: 250000,
        averageLoss: 180000,
        redFlagsCount: 45,
        learningValue: 8.5
      }
    ],
    sectorAnalysis: [
      {
        sector: 'Real Estate',
        stockCount: 45,
        totalTrades: 2340,
        uniqueTraders: 456,
        averageWinRate: 68.5,
        mostPopularStock: {
          symbol: 'VIC',
          name: 'Vingroup',
          trades: 1247
        },
        learningOpportunities: ['Real estate cycle analysis', 'Project evaluation']
      }
    ],
    charts: {
      sectorDistribution: {
        labels: ['Real Estate', 'Banking', 'Technology', 'Consumer', 'Energy'],
        datasets: [{
          data: [35, 28, 22, 15, 10],
          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
        }]
      },
      stockPerformance: {
        labels: ['VIC', 'VCB', 'FPT', 'MSN', 'HPG'],
        datasets: [
          {
            label: 'Win Rate (%)',
            data: [66.7, 72.1, 58.3, 64.2, 69.8],
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)'
          }
        ]
      }
    }
  }
});

// Custom hooks for each analytics section
export const useOverviewData = () => {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchOverviewData();
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error('Failed to fetch overview data');
      }
    } catch (err) {
      console.error('Error in useOverviewData:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data for development
      const mockResponse = getMockOverviewData();
      if (mockResponse.success) {
        setData(mockResponse.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchData();
    }
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const useTradingActivityData = (params?: any) => {
  const [data, setData] = useState<TradingActivityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchTradingActivityData(params);
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error('Failed to fetch trading activity data');
      }
    } catch (err) {
      console.error('Error in useTradingActivityData:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data for development
      const mockResponse = getMockTradingActivityData();
      if (mockResponse.success) {
        setData(mockResponse.data as TradingActivityData);
      }
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const usePerformanceData = (params?: any) => {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchPerformanceData(params);
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error('Failed to fetch performance data');
      }
    } catch (err) {
      console.error('Error in usePerformanceData:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data for development
      const mockResponse = getMockPerformanceData();
      if (mockResponse.success) {
        setData(mockResponse.data);
      }
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const useLearningData = (params?: any) => {
  const [data, setData] = useState<LearningData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchLearningData(params);
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error('Failed to fetch learning data');
      }
    } catch (err) {
      console.error('Error in useLearningData:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data for development
      const mockResponse = getMockLearningData();
      if (mockResponse.success) {
        setData(mockResponse.data as LearningData);
      }
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const usePopularStocksData = (params?: any) => {
  const [data, setData] = useState<PopularStocksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchPopularStocksData(params);
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error('Failed to fetch popular stocks data');
      }
    } catch (err) {
      console.error('Error in usePopularStocksData:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data for development
      const mockResponse = getMockPopularStocksData();
      if (mockResponse.success) {
        setData(mockResponse.data);
      }
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Real-time updates hook
export const useRealTimeUpdates = (interval = 30000) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    // Simulate WebSocket connection
    const connect = () => {
      setIsConnected(true);
      console.log('Connected to real-time updates');
    };

    const disconnect = () => {
      setIsConnected(false);
      console.log('Disconnected from real-time updates');
    };

    // Simulate connection
    connect();

    // Simulate periodic updates
    const updateInterval = setInterval(() => {
      setLastUpdate(new Date());
    }, interval);

    return () => {
      disconnect();
      clearInterval(updateInterval);
    };
  }, [interval]);

  return { isConnected, lastUpdate };
};