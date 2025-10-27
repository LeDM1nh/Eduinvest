// EduInvest Backend API Types
// Copy these types to your frontend project for type safety

export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher'
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

// Request DTOs
export interface RegisterRequest {
  email: string;
  name: string;
  phone: string;
  password: string;
  role?: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface ForgotPasswordRequest {
  email: string;
  role: UserRole;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// Response DTOs
export interface RegisterResponse {
  message: string;
  user: User;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  uptime: number;
}

// Error Response
export interface ErrorResponse {
  statusCode: number;
  message: string | string[];
  error: string;
}

// API Client Types
export interface ApiResponse<T> {
  data?: T;
  error?: ErrorResponse;
  success: boolean;
}

// Frontend State Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
  role: UserRole;
}

export interface RegisterFormData {
  email: string;
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

export interface ForgotPasswordFormData {
  email: string;
  role: UserRole;
}

export interface ResetPasswordFormData {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// Validation Error Types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  [key: string]: string | undefined;
}

// API Configuration
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
}

// Default API Configuration
export const DEFAULT_API_CONFIG: ApiConfig = {
  baseUrl: 'http://localhost:3000',
  timeout: 10000,
  retries: 3
};

// API Endpoints
export const API_ENDPOINTS = {
  HEALTH: '/health',
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password'
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  USER_EXISTS: 'User with this email already exists.',
  USER_NOT_FOUND: 'User not found.',
  INVALID_TOKEN: 'Invalid or expired token.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred.'
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  REGISTER_SUCCESS: 'Account created successfully!',
  LOGIN_SUCCESS: 'Welcome back!',
  PASSWORD_RESET_SENT: 'Password reset email sent.',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully!'
} as const;

// Form Validation Rules
export const VALIDATION_RULES = {
  EMAIL: {
    required: 'Email is required',
    pattern: 'Please enter a valid email address'
  },
  NAME: {
    required: 'Name is required',
    minLength: 'Name must be at least 2 characters'
  },
  PHONE: {
    required: 'Phone number is required',
    pattern: 'Please enter a valid Vietnamese phone number (+84xxxxxxxxx)'
  },
  PASSWORD: {
    required: 'Password is required',
    minLength: 'Password must be at least 6 characters'
  },
  CONFIRM_PASSWORD: {
    required: 'Please confirm your password',
    match: 'Passwords do not match'
  }
} as const;

// Phone Number Validation Regex
export const PHONE_REGEX = /^\+84[0-9]{9,10}$/;

// Email Validation Regex
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Utility Types
export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export type RequestHeaders = Record<string, string>;

export interface RequestOptions {
  method: ApiMethod;
  headers?: RequestHeaders;
  body?: string;
  timeout?: number;
}

// API Client Interface
export interface ApiClient {
  get<T>(url: string, headers?: RequestHeaders): Promise<ApiResponse<T>>;
  post<T>(url: string, data?: any, headers?: RequestHeaders): Promise<ApiResponse<T>>;
  put<T>(url: string, data?: any, headers?: RequestHeaders): Promise<ApiResponse<T>>;
  delete<T>(url: string, headers?: RequestHeaders): Promise<ApiResponse<T>>;
}

// Auth Service Interface
export interface AuthService {
  register(data: RegisterRequest): Promise<ApiResponse<RegisterResponse>>;
  login(data: LoginRequest): Promise<ApiResponse<LoginResponse>>;
  forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<ForgotPasswordResponse>>;
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<ResetPasswordResponse>>;
  logout(): void;
  getCurrentUser(): User | null;
  getToken(): string | null;
  isAuthenticated(): boolean;
}

// Example Usage:
/*
import { 
  User, 
  UserRole, 
  RegisterRequest, 
  LoginRequest, 
  ApiResponse,
  AuthService 
} from './types';

// Example API call
const registerUser = async (userData: RegisterRequest): Promise<ApiResponse<RegisterResponse>> => {
  try {
    const response = await fetch('http://localhost:3000/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { data, success: true };
    } else {
      return { error: data, success: false };
    }
  } catch (error) {
    return { 
      error: { 
        statusCode: 500, 
        message: 'Network error', 
        error: 'Internal Server Error' 
      }, 
      success: false 
    };
  }
};
*/
