import { useState, useEffect, useCallback } from 'react';
import { apiService, ApiResponse } from '../services/api';

// Generic hook for API calls
export function useApi<T>(
  apiCall: () => Promise<ApiResponse<T>>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      
      // Check if response has success field
      if (response.success !== undefined) {
        if (response.success) {
          // If response.data is an object with nested data (like {data: [...], pagination: {...}})
          // return the whole response.data object, not just the nested data array
          setData(response.data);
        } else {
          setError(response.error || 'API call failed');
        }
      } else {
        // If no success field, assume it's successful if response has data
        // Check for common data fields or if response itself is data
        if (response.data !== undefined) {
          setData(response.data);
        } else if (response && typeof response === 'object' && !response.error) {
          // If response is an object without error, treat it as data
          setData(response as T);
        } else {
          setError('No data received from API');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    execute();
  }, [execute]);

  const refetch = useCallback(() => {
    execute();
  }, [execute]);

  return { data, loading, error, refetch };
}

// Hook for portfolio data
export function usePortfolio() {
  return useApi(() => apiService.getPortfolio());
}

// Hook for portfolio statistics
export function usePortfolioStatistics() {
  return useApi(() => apiService.getPortfolioStatistics());
}

// Hook for portfolio performance
export function usePortfolioPerformance(period: '1m' | '3m' | '6m' | '1y' | 'max' = '1y') {
  return useApi(() => apiService.getPortfolioPerformance({ period }), [period]);
}

// Hook for stocks list
export function useStocks(params?: {
  page?: number;
  limit?: number;
  search?: string;
  sector?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  // Convert params object to string for stable dependency
  const paramsString = JSON.stringify(params || {});
  return useApi(() => apiService.getStocks(params), [paramsString]);
}

// Hook for single stock
export function useStock(stockId: string) {
  return useApi(() => apiService.getStock(stockId), [stockId]);
}

// Hook for stock prices
export function useStockPrices(
  stockId: string, 
  options?: {
    from?: string;
    to?: string;
    period?: 'daily' | 'weekly' | 'monthly';
    limit?: number;
  }
) {
  const optionsString = JSON.stringify(options || {});
  return useApi(() => apiService.getStockPrices(stockId, options), [stockId, optionsString]);
}

// Hook for stock news
export function useStockNews(stockId: string, limit?: number) {
  return useApi(() => apiService.getStockNews(stockId, { limit }), [stockId, limit]);
}

// Hook for stock ratings
export function useStockRatings(stockId: string) {
  const result = useApi(() => apiService.getStockRatings(stockId), [stockId]);
  
  // Transform the response to extract the data array
  return {
    ...result,
    data: result.data?.data || result.data
  };
}

// Hook for company info
export function useCompanyInfo(
  stockId: string, 
  options?: {
    includeRedFlags?: boolean;
    includeHistory?: boolean;
    historyLimit?: number;
    includeLeadership?: boolean;
    leadershipLimit?: number;
  }
) {
  const optionsString = JSON.stringify(options || {});
  return useApi(() => apiService.getCompanyInfo(stockId, options), [stockId, optionsString]);
}

// Hook for financials
export function useFinancials(
  stockId: string,
  options?: {
    limit?: number;
    offset?: number;
    periodType?: 'quarterly' | 'yearly';
    period?: string;
    sortOrder?: 'asc' | 'desc';
    includeRedFlags?: boolean;
  }
) {
  const optionsString = JSON.stringify(options || {});
  return useApi(() => apiService.getFinancials(stockId, options), [stockId, optionsString]);
}

// Hook for shareholders
export function useShareholders(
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
) {
  const optionsString = JSON.stringify(options || {});
  return useApi(() => apiService.getShareholders(stockId, options), [stockId, optionsString]);
}


// Hook for user balance
export function useBalance() {
  return useApi(() => apiService.getBalance());
}

// Hook for market overview
export function useMarketOverview() {
  return useApi(() => apiService.getMarketOverview());
}

// Hook for user profile
export function useProfile() {
  return useApi(() => apiService.getProfile());
}

// Hook for mutations (buy/sell stocks, update profile, etc.)
export function useMutation<T, P>(
  mutationFn: (params: P) => Promise<ApiResponse<T>>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (params: P): Promise<T | null> => {
    console.log('🚀 useMutation mutate called with params:', params);
    console.log('🚀 useMutation mutationFn:', mutationFn);
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 useMutation calling mutationFn...');
      const response = await mutationFn(params);
      console.log('🚀 useMutation response:', response);
      
      // Handle different response formats
      if (response && typeof response === 'object') {
        if (response.success === false) {
          console.log('🚀 useMutation failed, error:', response.error);
          setError(response.error || 'Mutation failed');
          return null;
        } else if (response.success === true && response.data) {
          console.log('🚀 useMutation success, returning data:', response.data);
          return response.data;
        } else if ((response as any).transactionId || (response as any).id) {
          // Direct response format (like buy stock API)
          console.log('🚀 useMutation success, returning direct response:', response);
          return response as T;
        }
      }
      
      console.log('🚀 useMutation unknown response format:', response);
      setError('Unknown response format');
      return null;
    } catch (err) {
      console.log('🚀 useMutation error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  }, [mutationFn]);

  return { mutate, loading, error };
}

// Hook for buying stocks
export function useBuyStock() {
  const mutation = useMutation((data: any) => apiService.buyStock(data));
  
  // Wrap mutate function with logging
  const originalMutate = mutation.mutate;
  mutation.mutate = (params: any) => {
    console.log('🔄 useBuyStock mutate called with:', params);
    return originalMutate(params);
  };
  
  return mutation;
}

// Hook for selling stocks
export function useSellStock() {
  return useMutation((data: any) => apiService.sellStock(data));
}

// Hook for updating profile
export function useUpdateProfile() {
  return useMutation((data: any) => apiService.updateProfile(data));
}

// Hook for changing password
export function useChangePassword() {
  return useMutation((data: any) => apiService.changePassword(data));
}

// Hook for trading history
export function useTradingHistory(params?: {
  page?: number;
  limit?: number;
  type?: 'buy' | 'sell';
  stockSymbol?: string;
  from?: string;
  to?: string;
}) {
  return useApi(() => apiService.getTradingHistory(params), [
    params?.page,
    params?.limit,
    params?.type,
    params?.stockSymbol,
    params?.from,
    params?.to
  ]);
}

// Student Management Hooks
export function useStudents(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: string;
  order?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getStudents(params), [paramsString]);
}

export function useStudent(id: string) {
  return useApi(() => apiService.getStudent(id), [id]);
}

export function useStudentStatistics() {
  return useApi(() => apiService.getStudentStatistics(), []);
}

export function useCreateStudent() {
  return useMutation((data: any) => apiService.createStudent(data));
}

export function useUpdateStudent() {
  return useMutation((data: { id: string; updates: any }) => apiService.updateStudent(data.id, data.updates));
}

export function useDeleteStudent() {
  return useMutation((id: string) => apiService.deleteStudent(id));
}

export function useUpdateStudentStatus() {
  return useMutation((data: { id: string; status: string }) => apiService.updateStudentStatus(data.id, { status: data.status }));
}

// Admin Stock Management Hooks
export function useAdminStocks(params?: {
  page?: number;
  limit?: number;
  search?: string;
  sector?: string;
  exchange?: string;
  isActive?: boolean;
  sort?: string;
  order?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getAdminStocks(params), [paramsString]);
}

export function useCreateStock() {
  return useMutation((data: any) => apiService.createStock(data));
}

// Analysis & Evaluation Hooks
export function usePerformanceAnalysis(params?: {
  period?: string;
  benchmark?: string;
  includeChartData?: boolean;
  chartPeriod?: string;
  granularity?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getPerformanceAnalysis(params), [paramsString]);
}

export function usePsychologyAnalysis(params?: {
  period?: string;
  analysisType?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getPsychologyAnalysis(params), [paramsString]);
}

export function useRedFlagsAnalysis(params?: {
  period?: string;
  status?: string;
  category?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getRedFlagsAnalysis(params), [paramsString]);
}

export function useSkillsAnalysis(params?: {
  period?: string;
  skillType?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getSkillsAnalysis(params), [paramsString]);
}

export function useRankingAnalysis(params?: {
  period?: string;
  benchmark?: string;
  category?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getRankingAnalysis(params), [paramsString]);
}

export function useRecommendationsAnalysis(params?: {
  period?: string;
  priority?: string;
  category?: string;
}) {
  const paramsString = JSON.stringify(params);
  return useApi(() => apiService.getRecommendationsAnalysis(params), [paramsString]);
}
