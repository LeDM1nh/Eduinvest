// API Configuration
export const API_CONFIG = {
  BASE_URL: (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000/api',
  WS_URL: (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:3000/ws',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// Default pagination settings
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// Chart configuration
export const CHART_CONFIG = {
  COLORS: {
    primary: '#38576b',
    success: '#52c41a',
    error: '#ff4d4f',
    warning: '#faad14',
    info: '#1890ff',
  },
  PERIODS: {
    '1d': '1 Day',
    '1w': '1 Week',
    '1m': '1 Month',
    '3m': '3 Months',
    '6m': '6 Months',
    '1y': '1 Year',
    'max': 'Max',
  },
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection error. Please check your internet connection.',
  UNAUTHORIZED: 'Login session has expired. Please login again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Data not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Invalid data.',
  INSUFFICIENT_BALANCE: 'Insufficient balance to perform transaction.',
  INSUFFICIENT_STOCKS: 'Insufficient stock quantity to sell.',
  STOCK_NOT_FOUND: 'Stock not found.',
  INVALID_QUANTITY: 'Invalid stock quantity.',
  MARKET_CLOSED: 'Market is closed.',
  PRICE_CHANGED: 'Stock price has changed. Please try again.',
};

// Success messages
export const SUCCESS_MESSAGES = {
  BUY_SUCCESS: 'Stock purchase successful!',
  SELL_SUCCESS: 'Stock sale successful!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!',
  DATA_LOADED: 'Data loaded successfully!',
};
