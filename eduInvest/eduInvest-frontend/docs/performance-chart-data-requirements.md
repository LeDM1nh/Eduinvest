# Yêu cầu dữ liệu cho Biểu đồ Hiệu suất Đầu tư

## Tổng quan
Màn hình Phân tích & Đánh giá cần hiển thị biểu đồ hiệu suất đầu tư để học viên có thể theo dõi và phân tích hiệu suất đầu tư của mình theo thời gian.

## API hiện tại
- **Endpoint**: `GET /analysis/performance`
- **Tham số**: `period`, `benchmark`
- **Vấn đề**: Dữ liệu hiện tại chỉ có các chỉ số tổng hợp, thiếu dữ liệu thời gian liên tục để vẽ biểu đồ

## Yêu cầu dữ liệu mới

### 1. Cấu trúc dữ liệu cần bổ sung

```typescript
interface PerformanceChartData {
  // Dữ liệu giá trị danh mục theo thời gian
  portfolioValue: {
    date: string;        // Format: "YYYY-MM-DD"
    value: number;       // Giá trị danh mục (VND)
    investedAmount: number; // Số tiền đã đầu tư (VND)
    profit: number;      // Lợi nhuận (VND)
    profitPercent: number; // Lợi nhuận (%)
  }[];
  
  // Dữ liệu benchmark (VN-Index) theo thời gian
  benchmarkValue: {
    date: string;        // Format: "YYYY-MM-DD"
    value: number;       // Giá trị VN-Index
    change: number;      // Thay đổi điểm
    changePercent: number; // Thay đổi (%)
  }[];
  
  // Dữ liệu lợi nhuận hàng ngày
  dailyReturns: {
    date: string;        // Format: "YYYY-MM-DD"
    return: number;      // Lợi nhuận hàng ngày (%)
    volume: number;      // Khối lượng giao dịch
    trades: number;      // Số giao dịch
  }[];
  
  // Dữ liệu phân bố lợi nhuận
  returnDistribution: {
    range: string;       // Ví dụ: "-5% to -3%", "-3% to -1%", etc.
    count: number;       // Số ngày trong khoảng này
    percentage: number;  // Tỷ lệ phần trăm
  }[];
  
  // Dữ liệu so sánh với các kỳ khác
  periodComparison: {
    period: string;      // "1M", "3M", "6M", "1Y", "YTD"
    portfolioReturn: number;  // Lợi nhuận danh mục (%)
    benchmarkReturn: number;  // Lợi nhuận VN-Index (%)
    outperformance: number;   // Vượt trội (+/- %)
  }[];
}
```

### 2. Cập nhật API Response

```typescript
interface PerformanceAnalysisResponse {
  // Dữ liệu hiện tại (giữ nguyên)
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
  };
  
  currentPortfolioValue: number;
  totalTrades: number;
  
  // Dữ liệu mới cho biểu đồ
  chartData: PerformanceChartData;
  
  // Metadata
  lastUpdated: string;
  dataRange: {
    startDate: string;
    endDate: string;
    totalDays: number;
  };
}
```

### 3. Tham số API mới

```typescript
interface PerformanceAnalysisParams {
  period?: string;           // "1M", "3M", "6M", "1Y", "ALL"
  benchmark?: string;        // "VN-INDEX", "VN30", "HNX-INDEX"
  includeChartData?: boolean; // true/false - có bao gồm dữ liệu biểu đồ không
  chartPeriod?: string;      // "1M", "3M", "6M", "1Y" - kỳ dữ liệu biểu đồ
  granularity?: string;      // "daily", "weekly", "monthly" - độ chi tiết dữ liệu
}
```

## Các loại biểu đồ cần hiển thị

### 1. Biểu đồ chính - Hiệu suất danh mục vs Benchmark
- **Loại**: Line Chart
- **Dữ liệu**: `portfolioValue` và `benchmarkValue`
- **Mục đích**: So sánh hiệu suất danh mục với VN-Index

### 2. Biểu đồ lợi nhuận tích lũy
- **Loại**: Area Chart
- **Dữ liệu**: `portfolioValue.profitPercent`
- **Mục đích**: Hiển thị lợi nhuận tích lũy theo thời gian

### 3. Biểu đồ lợi nhuận hàng ngày
- **Loại**: Bar Chart
- **Dữ liệu**: `dailyReturns.return`
- **Mục đích**: Phân tích biến động lợi nhuận hàng ngày

### 4. Biểu đồ phân bố lợi nhuận
- **Loại**: Histogram
- **Dữ liệu**: `returnDistribution`
- **Mục đích**: Phân tích tần suất các mức lợi nhuận

### 5. Biểu đồ so sánh kỳ
- **Loại**: Bar Chart
- **Dữ liệu**: `periodComparison`
- **Mục đích**: So sánh hiệu suất qua các kỳ khác nhau

## Yêu cầu kỹ thuật

### 1. Performance
- Dữ liệu biểu đồ nên được cache để tăng tốc độ tải
- Hỗ trợ pagination cho dữ liệu dài hạn
- Compression cho dữ liệu lớn

### 2. Data Quality
- Đảm bảo dữ liệu liên tục (không có gap)
- Xử lý các ngày nghỉ lễ (sử dụng giá trị cuối cùng)
- Làm tròn số liệu phù hợp (2 chữ số thập phân cho %)

### 3. Error Handling
- Trả về dữ liệu mặc định khi không có dữ liệu
- Thông báo rõ ràng khi thiếu dữ liệu cho kỳ được yêu cầu

## Ví dụ Response

```json
{
  "success": true,
  "data": {
    "performanceMetrics": {
      "totalProfit": {
        "value": 15000000,
        "percentage": 12.5,
        "trend": "up"
      },
      "roi": {
        "value": 15.2,
        "benchmark": 8.7,
        "outperformance": true
      },
      "sharpeRatio": {
        "value": 1.25,
        "interpretation": "Tốt"
      },
      "maxDrawdown": {
        "value": -8.5,
        "period": "2024-01-15 to 2024-01-20"
      },
      "winRate": {
        "value": 68.5,
        "winningTrades": 137,
        "totalTrades": 200
      }
    },
    "chartData": {
      "portfolioValue": [
        {
          "date": "2024-01-01",
          "value": 100000000,
          "investedAmount": 100000000,
          "profit": 0,
          "profitPercent": 0
        },
        {
          "date": "2024-01-02",
          "value": 102500000,
          "investedAmount": 100000000,
          "profit": 2500000,
          "profitPercent": 2.5
        }
        // ... more data points
      ],
      "benchmarkValue": [
        {
          "date": "2024-01-01",
          "value": 1200.5,
          "change": 0,
          "changePercent": 0
        },
        {
          "date": "2024-01-02",
          "value": 1215.2,
          "change": 14.7,
          "changePercent": 1.22
        }
        // ... more data points
      ],
      "dailyReturns": [
        {
          "date": "2024-01-01",
          "return": 0,
          "volume": 0,
          "trades": 0
        },
        {
          "date": "2024-01-02",
          "return": 2.5,
          "volume": 5000000,
          "trades": 3
        }
        // ... more data points
      ],
      "returnDistribution": [
        {
          "range": "-5% to -3%",
          "count": 5,
          "percentage": 2.5
        },
        {
          "range": "-3% to -1%",
          "count": 15,
          "percentage": 7.5
        }
        // ... more ranges
      ],
      "periodComparison": [
        {
          "period": "1M",
          "portfolioReturn": 5.2,
          "benchmarkReturn": 3.1,
          "outperformance": 2.1
        },
        {
          "period": "3M",
          "portfolioReturn": 12.8,
          "benchmarkReturn": 8.5,
          "outperformance": 4.3
        }
        // ... more periods
      ]
    },
    "currentPortfolioValue": 112500000,
    "totalTrades": 200,
    "lastUpdated": "2024-01-15T10:30:00Z",
    "dataRange": {
      "startDate": "2024-01-01",
      "endDate": "2024-01-15",
      "totalDays": 15
    }
  }
}
```

## Timeline thực hiện

1. **Phase 1** (1 tuần): Cập nhật API để trả về dữ liệu biểu đồ cơ bản
2. **Phase 2** (1 tuần): Tích hợp Chart.js và hiển thị biểu đồ chính
3. **Phase 3** (1 tuần): Thêm các biểu đồ phụ và tối ưu performance
4. **Phase 4** (1 tuần): Testing và fine-tuning

## Liên hệ
Nếu có thắc mắc về yêu cầu này, vui lòng liên hệ team Frontend để được hỗ trợ chi tiết.
