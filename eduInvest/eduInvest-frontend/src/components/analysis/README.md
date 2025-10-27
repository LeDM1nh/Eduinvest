# Analysis & Evaluation Screen - Mock Data

## Overview

The Analysis & Evaluation screen has been updated to use mock data instead of calling real APIs. This helps:

- Display charts immediately without backend
- Test and demo features easily
- Develop frontend independently from backend

## Mock Data Structure

### 1. Performance Analysis Data

File: `src/utils/mockData.ts`

```typescript
interface MockPerformanceData {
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
```

### 2. Other Mock Data Types

- **Psychology Analysis**: Trading psychology analysis data
- **Red Flags Analysis**: Red flags and warning data
- **Skills Analysis**: Skills assessment data
- **Ranking Analysis**: Student ranking data
- **Recommendations Analysis**: Recommendations data

## Usage

### 1. In PerformanceTab

```typescript
import { generateMockPerformanceData } from '../../../utils/mockData';

// Create mock data for 1 year period
const mockData = generateMockPerformanceData('1Y');

// Create mock data for 3 months period
const mockData3M = generateMockPerformanceData('3M');
```

### 2. In other tabs

```typescript
import { 
  generateMockPsychologyData,
  generateMockRedFlagsData,
  generateMockSkillsData,
  generateMockRankingData,
  generateMockRecommendationsData
} from '../../../utils/mockData';

// Use corresponding functions
const psychologyData = generateMockPsychologyData();
const redFlagsData = generateMockRedFlagsData();
```

## Mock Data Features

### 1. Realistic Data

- **Portfolio Value**: Starts from 100M VND, grows over time
- **VN-Index**: Starts from 1000 points, has realistic volatility
- **Daily Returns**: Has volatility and natural trends
- **Financial Indicators**: Sharpe ratio, max drawdown, win rate calculated based on real data

### 2. Interactive Features

- **Period Selection**: 1M, 3M, 6M, 1Y, ALL
- **Data Refresh**: Generate new random data
- **Dynamic Charts**: Display 4 different chart types

### 3. Chart Display

1. **Main Performance Chart**: Portfolio vs VN-Index comparison
2. **Daily Returns Chart**: Bar chart with color differentiation
3. **Returns Distribution Chart**: Histogram of return ranges
4. **Period Comparison Chart**: Performance comparison across different periods

## Demo Component

File: `src/components/analysis/demo/PerformanceDemo.tsx`

Demo component to test and display performance charts with mock data.

### Demo Usage

```typescript
import PerformanceDemo from './components/analysis/demo/PerformanceDemo';

// In parent component
<PerformanceDemo />
```

## Switching to Real API

When backend is ready, can easily switch:

1. Replace `generateMockPerformanceData()` with `usePerformanceAnalysis()`
2. Update data structure to match API response
3. Remove unnecessary mock data files

## Notes

- Mock data is generated randomly on each refresh
- Data has high realism with natural trading patterns
- Can adjust parameters in `generateMockPerformanceData()` to change behavior
- All data has format compatible with current components

