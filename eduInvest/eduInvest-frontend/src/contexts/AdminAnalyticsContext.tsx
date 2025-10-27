import React, { createContext, useContext, useReducer, useCallback, ReactNode, useEffect } from 'react';
import { message } from 'antd';
import { 
  useOverviewData, 
  useTradingActivityData, 
  usePerformanceData, 
  useLearningData, 
  usePopularStocksData 
} from '../hooks/useAdminAnalytics';

// Types
interface AdminAnalyticsState {
  // Overview data
  overview: {
    data: any;
    loading: boolean;
    error: string | null;
  };
  
  // Trading activity data
  tradingActivity: {
    data: any;
    loading: boolean;
    error: string | null;
    filters: {
      period: string;
      studentType: string;
      tradeType: string;
    };
  };
  
  // Performance data
  performance: {
    data: any;
    loading: boolean;
    error: string | null;
    filters: {
      period: string;
      benchmark: string;
      performanceType: string;
    };
  };
  
  // Learning data
  learning: {
    data: any;
    loading: boolean;
    error: string | null;
    filters: {
      period: string;
      redFlagType: string;
      learningStatus: string;
    };
  };
  
  // Popular stocks data
  popularStocks: {
    data: any;
    loading: boolean;
    error: string | null;
    filters: {
      period: string;
      sector: string;
      sortBy: string;
    };
  };
  
  // Real-time status
  realTime: {
    isConnected: boolean;
    lastUpdate: Date;
  };
  
  // Export status
  export: {
    exporting: boolean;
    exportType: string | null;
  };
  
  // UI state
  ui: {
    activeTab: string;
    sidebarCollapsed: boolean;
    theme: 'light' | 'dark';
  };
}

// Action types
type AdminAnalyticsAction =
  | { type: 'SET_OVERVIEW_DATA'; payload: { data: any; loading: boolean; error: string | null } }
  | { type: 'SET_TRADING_ACTIVITY_DATA'; payload: { data: any; loading: boolean; error: string | null } }
  | { type: 'SET_TRADING_ACTIVITY_FILTERS'; payload: any }
  | { type: 'SET_PERFORMANCE_DATA'; payload: { data: any; loading: boolean; error: string | null } }
  | { type: 'SET_PERFORMANCE_FILTERS'; payload: any }
  | { type: 'SET_LEARNING_DATA'; payload: { data: any; loading: boolean; error: string | null } }
  | { type: 'SET_LEARNING_FILTERS'; payload: any }
  | { type: 'SET_POPULAR_STOCKS_DATA'; payload: { data: any; loading: boolean; error: string | null } }
  | { type: 'SET_POPULAR_STOCKS_FILTERS'; payload: any }
  | { type: 'SET_REAL_TIME_STATUS'; payload: { isConnected: boolean; lastUpdate: Date } }
  | { type: 'SET_EXPORT_STATUS'; payload: { exporting: boolean; exportType: string | null } }
  | { type: 'SET_ACTIVE_TAB'; payload: string }
  | { type: 'SET_SIDEBAR_COLLAPSED'; payload: boolean }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'RESET_ALL_DATA' };

// Initial state
const initialState: AdminAnalyticsState = {
  overview: {
    data: null,
    loading: false,
    error: null
  },
  tradingActivity: {
    data: null,
    loading: false,
    error: null,
    filters: {
      period: '30d',
      studentType: 'all',
      tradeType: 'all'
    }
  },
  performance: {
    data: null,
    loading: false,
    error: null,
    filters: {
      period: '30d',
      benchmark: 'vn-index',
      performanceType: 'all'
    }
  },
  learning: {
    data: null,
    loading: false,
    error: null,
    filters: {
      period: '30d',
      redFlagType: 'all',
      learningStatus: 'all'
    }
  },
  popularStocks: {
    data: null,
    loading: false,
    error: null,
    filters: {
      period: '30d',
      sector: 'all',
      sortBy: 'trades'
    }
  },
  realTime: {
    isConnected: false,
    lastUpdate: new Date()
  },
  export: {
    exporting: false,
    exportType: null
  },
  ui: {
    activeTab: 'trading-activity',
    sidebarCollapsed: false,
    theme: 'light'
  }
};

// Reducer
const adminAnalyticsReducer = (state: AdminAnalyticsState, action: AdminAnalyticsAction): AdminAnalyticsState => {
  switch (action.type) {
    case 'SET_OVERVIEW_DATA':
      return {
        ...state,
        overview: {
          ...state.overview,
          ...action.payload
        }
      };
    
    case 'SET_TRADING_ACTIVITY_DATA':
      return {
        ...state,
        tradingActivity: {
          ...state.tradingActivity,
          ...action.payload
        }
      };
    
    case 'SET_TRADING_ACTIVITY_FILTERS':
      return {
        ...state,
        tradingActivity: {
          ...state.tradingActivity,
          filters: {
            ...state.tradingActivity.filters,
            ...action.payload
          }
        }
      };
    
    case 'SET_PERFORMANCE_DATA':
      return {
        ...state,
        performance: {
          ...state.performance,
          ...action.payload
        }
      };
    
    case 'SET_PERFORMANCE_FILTERS':
      return {
        ...state,
        performance: {
          ...state.performance,
          filters: {
            ...state.performance.filters,
            ...action.payload
          }
        }
      };
    
    case 'SET_LEARNING_DATA':
      return {
        ...state,
        learning: {
          ...state.learning,
          ...action.payload
        }
      };
    
    case 'SET_LEARNING_FILTERS':
      return {
        ...state,
        learning: {
          ...state.learning,
          filters: {
            ...state.learning.filters,
            ...action.payload
          }
        }
      };
    
    case 'SET_POPULAR_STOCKS_DATA':
      return {
        ...state,
        popularStocks: {
          ...state.popularStocks,
          ...action.payload
        }
      };
    
    case 'SET_POPULAR_STOCKS_FILTERS':
      return {
        ...state,
        popularStocks: {
          ...state.popularStocks,
          filters: {
            ...state.popularStocks.filters,
            ...action.payload
          }
        }
      };
    
    case 'SET_REAL_TIME_STATUS':
      return {
        ...state,
        realTime: {
          ...state.realTime,
          ...action.payload
        }
      };
    
    case 'SET_EXPORT_STATUS':
      return {
        ...state,
        export: {
          ...state.export,
          ...action.payload
        }
      };
    
    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        ui: {
          ...state.ui,
          activeTab: action.payload
        }
      };
    
    case 'SET_SIDEBAR_COLLAPSED':
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarCollapsed: action.payload
        }
      };
    
    case 'SET_THEME':
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: action.payload
        }
      };
    
    case 'RESET_ALL_DATA':
      return initialState;
    
    default:
      return state;
  }
};

// Context
const AdminAnalyticsContext = createContext<{
  state: AdminAnalyticsState;
  actions: {
    // Overview actions
    setOverviewData: (data: any, loading: boolean, error: string | null) => void;
    
    // Trading activity actions
    setTradingActivityData: (data: any, loading: boolean, error: string | null) => void;
    setTradingActivityFilters: (filters: any) => void;
    
    // Performance actions
    setPerformanceData: (data: any, loading: boolean, error: string | null) => void;
    setPerformanceFilters: (filters: any) => void;
    
    // Learning actions
    setLearningData: (data: any, loading: boolean, error: string | null) => void;
    setLearningFilters: (filters: any) => void;
    
    // Popular stocks actions
    setPopularStocksData: (data: any, loading: boolean, error: string | null) => void;
    setPopularStocksFilters: (filters: any) => void;
    
    // Real-time actions
    setRealTimeStatus: (isConnected: boolean, lastUpdate: Date) => void;
    
    // Export actions
    setExportStatus: (exporting: boolean, exportType: string | null) => void;
    
    // UI actions
    setActiveTab: (tab: string) => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    setTheme: (theme: 'light' | 'dark') => void;
    
    // Utility actions
    resetAllData: () => void;
    refreshAllData: () => Promise<void>;
  };
} | null>(null);

// Provider component
export const AdminAnalyticsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(adminAnalyticsReducer, initialState);

  // Use API hooks for real data
  const overviewHook = useOverviewData();
  const tradingActivityHook = useTradingActivityData(state.tradingActivity.filters);
  const performanceHook = usePerformanceData(state.performance.filters);
  const learningHook = useLearningData(state.learning.filters);
  const popularStocksHook = usePopularStocksData(state.popularStocks.filters);

  // Sync hook data with context state
  useEffect(() => {
    setOverviewData(overviewHook.data, overviewHook.loading, overviewHook.error);
  }, [overviewHook.data, overviewHook.loading, overviewHook.error]);

  useEffect(() => {
    setTradingActivityData(tradingActivityHook.data, tradingActivityHook.loading, tradingActivityHook.error);
  }, [tradingActivityHook.data, tradingActivityHook.loading, tradingActivityHook.error]);

  useEffect(() => {
    setPerformanceData(performanceHook.data, performanceHook.loading, performanceHook.error);
  }, [performanceHook.data, performanceHook.loading, performanceHook.error]);

  useEffect(() => {
    setLearningData(learningHook.data, learningHook.loading, learningHook.error);
  }, [learningHook.data, learningHook.loading, learningHook.error]);

  useEffect(() => {
    setPopularStocksData(popularStocksHook.data, popularStocksHook.loading, popularStocksHook.error);
  }, [popularStocksHook.data, popularStocksHook.loading, popularStocksHook.error]);

  // Action creators
  const setOverviewData = useCallback((data: any, loading: boolean, error: string | null) => {
    dispatch({ type: 'SET_OVERVIEW_DATA', payload: { data, loading, error } });
  }, []);

  const setTradingActivityData = useCallback((data: any, loading: boolean, error: string | null) => {
    dispatch({ type: 'SET_TRADING_ACTIVITY_DATA', payload: { data, loading, error } });
  }, []);

  const setTradingActivityFilters = useCallback((filters: any) => {
    dispatch({ type: 'SET_TRADING_ACTIVITY_FILTERS', payload: filters });
  }, []);

  const setPerformanceData = useCallback((data: any, loading: boolean, error: string | null) => {
    dispatch({ type: 'SET_PERFORMANCE_DATA', payload: { data, loading, error } });
  }, []);

  const setPerformanceFilters = useCallback((filters: any) => {
    dispatch({ type: 'SET_PERFORMANCE_FILTERS', payload: filters });
  }, []);

  const setLearningData = useCallback((data: any, loading: boolean, error: string | null) => {
    dispatch({ type: 'SET_LEARNING_DATA', payload: { data, loading, error } });
  }, []);

  const setLearningFilters = useCallback((filters: any) => {
    dispatch({ type: 'SET_LEARNING_FILTERS', payload: filters });
  }, []);

  const setPopularStocksData = useCallback((data: any, loading: boolean, error: string | null) => {
    dispatch({ type: 'SET_POPULAR_STOCKS_DATA', payload: { data, loading, error } });
  }, []);

  const setPopularStocksFilters = useCallback((filters: any) => {
    dispatch({ type: 'SET_POPULAR_STOCKS_FILTERS', payload: filters });
  }, []);

  const setRealTimeStatus = useCallback((isConnected: boolean, lastUpdate: Date) => {
    dispatch({ type: 'SET_REAL_TIME_STATUS', payload: { isConnected, lastUpdate } });
  }, []);

  const setExportStatus = useCallback((exporting: boolean, exportType: string | null) => {
    dispatch({ type: 'SET_EXPORT_STATUS', payload: { exporting, exportType } });
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  }, []);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    dispatch({ type: 'SET_SIDEBAR_COLLAPSED', payload: collapsed });
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    dispatch({ type: 'SET_THEME', payload: theme });
  }, []);

  const resetAllData = useCallback(() => {
    dispatch({ type: 'RESET_ALL_DATA' });
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      // Refresh all data using hooks
      await Promise.all([
        overviewHook.refetch(),
        tradingActivityHook.refetch(),
        performanceHook.refetch(),
        learningHook.refetch(),
        popularStocksHook.refetch()
      ]);

      message.success('Data has been updated');
    } catch (error) {
      message.error('Error updating data');
    }
  }, [overviewHook, tradingActivityHook, performanceHook, learningHook, popularStocksHook]);

  const actions = {
    setOverviewData,
    setTradingActivityData,
    setTradingActivityFilters,
    setPerformanceData,
    setPerformanceFilters,
    setLearningData,
    setLearningFilters,
    setPopularStocksData,
    setPopularStocksFilters,
    setRealTimeStatus,
    setExportStatus,
    setActiveTab,
    setSidebarCollapsed,
    setTheme,
    resetAllData,
    refreshAllData
  };

  return (
    <AdminAnalyticsContext.Provider value={{ state, actions }}>
      {children}
    </AdminAnalyticsContext.Provider>
  );
};

// Hook to use the context
export const useAdminAnalyticsContext = () => {
  const context = useContext(AdminAnalyticsContext);
  if (!context) {
    throw new Error('useAdminAnalyticsContext must be used within an AdminAnalyticsProvider');
  }
  return context;
};