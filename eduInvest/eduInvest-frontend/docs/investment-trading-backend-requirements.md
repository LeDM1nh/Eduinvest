# 📈 **Tài liệu yêu cầu Backend - Module Đầu tư & Giao dịch**

## 🎯 **Tổng quan**

Tài liệu này mô tả chi tiết các yêu cầu backend cho module Đầu tư & Giao dịch của nền tảng EduInvest. Module này bao gồm: Thị trường cổ phiếu, Chi tiết cổ phiếu, Danh mục đầu tư, Lịch sử giao dịch, và Quản lý tài khoản đầu tư.

---

## 🗄️ **1. Cơ sở dữ liệu (Database Schema)**

### **1.1 Bảng Stocks (Cổ phiếu)**
```sql
CREATE TABLE stocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    current_price DECIMAL(15,2) NOT NULL,
    change_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    change_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    volume VARCHAR(20),
    market_cap BIGINT,
    pe_ratio DECIMAL(8,2),
    pb_ratio DECIMAL(8,2),
    eps DECIMAL(15,2),
    roe DECIMAL(5,2),
    sector VARCHAR(100),
    industry VARCHAR(100),
    exchange VARCHAR(10) DEFAULT 'HOSE',
    high_52w DECIMAL(15,2),
    low_52w DECIMAL(15,2),
    avg_volume VARCHAR(20),
    beta DECIMAL(4,2),
    dividend DECIMAL(15,2) DEFAULT 0,
    dividend_yield DECIMAL(5,2) DEFAULT 0,
    shares_outstanding BIGINT,
    float_shares BIGINT,
    insider_ownership DECIMAL(5,2),
    institutional_ownership DECIMAL(5,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_stocks_symbol ON stocks(symbol);
CREATE INDEX idx_stocks_sector ON stocks(sector);
CREATE INDEX idx_stocks_exchange ON stocks(exchange);
CREATE INDEX idx_stocks_active ON stocks(is_active);
```

### **1.2 Bảng Stock_Prices (Lịch sử giá cổ phiếu)**
```sql
CREATE TABLE stock_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stock_id UUID NOT NULL,
    date DATE NOT NULL,
    open_price DECIMAL(15,2) NOT NULL,
    high_price DECIMAL(15,2) NOT NULL,
    low_price DECIMAL(15,2) NOT NULL,
    close_price DECIMAL(15,2) NOT NULL,
    volume BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
    UNIQUE KEY unique_stock_date (stock_id, date)
);

-- Indexes
CREATE INDEX idx_stock_prices_stock_id ON stock_prices(stock_id);
CREATE INDEX idx_stock_prices_date ON stock_prices(date);
CREATE INDEX idx_stock_prices_stock_date ON stock_prices(stock_id, date);
```

### **1.3 Bảng User_Portfolios (Danh mục đầu tư)**
```sql
CREATE TABLE user_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    stock_id UUID NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    average_price DECIMAL(15,2) NOT NULL,
    total_investment DECIMAL(15,2) NOT NULL,
    current_value DECIMAL(15,2) NOT NULL,
    profit_loss DECIMAL(15,2) NOT NULL DEFAULT 0,
    profit_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_stock (user_id, stock_id)
);

-- Indexes
CREATE INDEX idx_user_portfolios_user_id ON user_portfolios(user_id);
CREATE INDEX idx_user_portfolios_stock_id ON user_portfolios(stock_id);
```

### **1.4 Bảng Transactions (Giao dịch)**
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    stock_id UUID NOT NULL,
    transaction_type ENUM('buy', 'sell') NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    trading_fee DECIMAL(15,2) NOT NULL,
    net_amount DECIMAL(15,2) NOT NULL,
    transaction_date TIMESTAMP NOT NULL,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_stock_id ON transactions(stock_id);
CREATE INDEX idx_transactions_type ON transactions(transaction_type);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_status ON transactions(status);
```

### **1.5 Bảng User_Balances (Số dư tài khoản)**
```sql
CREATE TABLE user_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    cash_balance DECIMAL(15,2) DEFAULT 50000000,
    total_assets DECIMAL(15,2) DEFAULT 50000000,
    initial_capital DECIMAL(15,2) DEFAULT 50000000,
    total_profit DECIMAL(15,2) DEFAULT 0,
    profit_percent DECIMAL(5,2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_balance (user_id)
);

-- Indexes
CREATE INDEX idx_user_balances_user_id ON user_balances(user_id);
```

### **1.6 Bảng Stock_News (Tin tức cổ phiếu)**
```sql
CREATE TABLE stock_news (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stock_id UUID NOT NULL,
    title VARCHAR(500) NOT NULL,
    content TEXT,
    source VARCHAR(100),
    sentiment ENUM('positive', 'negative', 'neutral') DEFAULT 'neutral',
    published_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_stock_news_stock_id ON stock_news(stock_id);
CREATE INDEX idx_stock_news_published_at ON stock_news(published_at);
CREATE INDEX idx_stock_news_sentiment ON stock_news(sentiment);
```

### **1.7 Bảng Analyst_Ratings (Đánh giá nhà phân tích)**
```sql
CREATE TABLE analyst_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stock_id UUID NOT NULL,
    firm_name VARCHAR(100) NOT NULL,
    rating ENUM('buy', 'hold', 'sell') NOT NULL,
    target_price DECIMAL(15,2),
    change_direction ENUM('up', 'down', 'unchanged') DEFAULT 'unchanged',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_analyst_ratings_stock_id ON analyst_ratings(stock_id);
CREATE INDEX idx_analyst_ratings_rating ON analyst_ratings(rating);
```

---

## 🔌 **2. API Endpoints**

### **2.1 Stock Management APIs**

#### **GET /api/stocks**
Lấy danh sách cổ phiếu với phân trang và bộ lọc
```typescript
// Query Parameters
interface GetStocksQuery {
  page?: number;           // Default: 1
  limit?: number;          // Default: 20
  sector?: string;         // Filter by sector
  exchange?: string;       // Filter by exchange
  search?: string;         // Search by symbol or name
  sort_by?: 'price' | 'change' | 'volume' | 'market_cap';
  sort_order?: 'asc' | 'desc';
}

// Response
interface GetStocksResponse {
  data: Stock[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
```

#### **GET /api/stocks/:symbol**
Lấy chi tiết cổ phiếu theo symbol
```typescript
// Response
interface StockDetailResponse {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  change_percent: number;
  change_amount: number;
  volume: string;
  market_cap: number;
  pe_ratio: number;
  pb_ratio: number;
  eps: number;
  roe: number;
  sector: string;
  industry: string;
  exchange: string;
  high_52w: number;
  low_52w: number;
  avg_volume: string;
  beta: number;
  dividend: number;
  dividend_yield: number;
  shares_outstanding: number;
  float_shares: number;
  insider_ownership: number;
  institutional_ownership: number;
  created_at: string;
  updated_at: string;
}
```

#### **GET /api/stocks/:symbol/prices**
Lấy lịch sử giá cổ phiếu
```typescript
// Query Parameters
interface GetStockPricesQuery {
  from?: string;           // YYYY-MM-DD
  to?: string;             // YYYY-MM-DD
  period?: 'daily' | 'weekly' | 'monthly';
  limit?: number;          // Default: 30
}

// Response
interface StockPricesResponse {
  data: {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }[];
}
```

### **2.2 Portfolio Management APIs**

#### **GET /api/portfolio**
Lấy danh mục đầu tư của user hiện tại
```typescript
// Headers: Authorization: Bearer <token>
// Response
interface PortfolioResponse {
  data: {
    symbol: string;
    name: string;
    quantity: number;
    average_price: number;
    current_price: number;
    total_investment: number;
    current_value: number;
    profit_loss: number;
    profit_percent: number;
  }[];
  summary: {
    total_investment: number;
    total_value: number;
    total_profit: number;
    profit_percent: number;
  };
}
```

#### **GET /api/portfolio/statistics**
Lấy thống kê danh mục đầu tư
```typescript
// Response
interface PortfolioStatsResponse {
  total_trades: number;
  buy_trades: number;
  sell_trades: number;
  total_profit: number;
  win_rate: number;
  avg_profit_per_trade: number;
  best_performing_stock: {
    symbol: string;
    name: string;
    profit_percent: number;
  };
  worst_performing_stock: {
    symbol: string;
    name: string;
    profit_percent: number;
  };
}
```

### **2.3 Trading APIs**

#### **POST /api/trading/buy**
Mua cổ phiếu
```typescript
// Request Body
interface BuyStockRequest {
  stock_symbol: string;
  quantity: number;
  price?: number;          // Optional for market order
  order_type: 'market' | 'limit';
}

// Response
interface BuyStockResponse {
  transaction_id: string;
  stock_symbol: string;
  quantity: number;
  price: number;
  total_amount: number;
  trading_fee: number;
  net_amount: number;
  status: 'completed' | 'pending';
  message: string;
}
```

#### **POST /api/trading/sell**
Bán cổ phiếu
```typescript
// Request Body
interface SellStockRequest {
  stock_symbol: string;
  quantity: number;
  price?: number;          // Optional for market order
  order_type: 'market' | 'limit';
}

// Response
interface SellStockResponse {
  transaction_id: string;
  stock_symbol: string;
  quantity: number;
  price: number;
  total_amount: number;
  trading_fee: number;
  net_amount: number;
  status: 'completed' | 'pending';
  message: string;
}
```

#### **GET /api/trading/history**
Lấy lịch sử giao dịch
```typescript
// Query Parameters
interface GetTradingHistoryQuery {
  page?: number;
  limit?: number;
  type?: 'buy' | 'sell' | 'all';
  stock_symbol?: string;
  from?: string;           // YYYY-MM-DD
  to?: string;             // YYYY-MM-DD
}

// Response
interface TradingHistoryResponse {
  data: {
    id: string;
    stock_symbol: string;
    stock_name: string;
    transaction_type: 'buy' | 'sell';
    quantity: number;
    price: number;
    total_amount: number;
    trading_fee: number;
    net_amount: number;
    transaction_date: string;
    status: string;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
```

### **2.4 User Balance APIs**

#### **GET /api/balance**
Lấy số dư tài khoản
```typescript
// Headers: Authorization: Bearer <token>
// Response
interface BalanceResponse {
  cash_balance: number;
  total_assets: number;
  initial_capital: number;
  total_profit: number;
  profit_percent: number;
  portfolio_value: number;
}
```

### **2.5 Market Overview APIs**

#### **GET /api/market/overview**
Lấy tổng quan thị trường
```typescript
// Response
interface MarketOverviewResponse {
  total_stocks: number;
  advancing_stocks: number;
  declining_stocks: number;
  unchanged_stocks: number;
  market_cap: number;
  volume: number;
  top_gainers: {
    symbol: string;
    name: string;
    price: number;
    change_percent: number;
  }[];
  top_losers: {
    symbol: string;
    name: string;
    price: number;
    change_percent: number;
  }[];
  most_active: {
    symbol: string;
    name: string;
    volume: string;
    price: number;
  }[];
}
```

#### **GET /api/market/sectors**
Lấy thống kê theo ngành
```typescript
// Response
interface MarketSectorsResponse {
  data: {
    sector: string;
    stock_count: number;
    avg_change: number;
    total_market_cap: number;
    top_stock: {
      symbol: string;
      name: string;
      price: number;
      change_percent: number;
    };
  }[];
}
```

### **2.6 User Profile APIs**

#### **PUT /api/profile**
Cập nhật thông tin cá nhân
```typescript
// Request Body
interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  address?: string;
  birthday?: string;
}

// Response
interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    birthday: string;
    updated_at: string;
  };
}
```

#### **PUT /api/profile/password**
Thay đổi mật khẩu
```typescript
// Request Body
interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// Response
interface ChangePasswordResponse {
  success: boolean;
  message: string;
}
```

### **2.7 Real-time Data APIs**

#### **GET /api/stocks/real-time-prices**
Lấy giá real-time của nhiều cổ phiếu
```typescript
// Query Parameters
interface GetRealTimePricesQuery {
  symbols: string;  // Comma-separated: "VIC,VCB,VHM"
}

// Response
interface RealTimePricesResponse {
  data: {
    symbol: string;
    price: number;
    change_percent: number;
    change_amount: number;
    volume: string;
    last_updated: string;
  }[];
}
```

#### **WebSocket /ws/stocks/:symbol**
WebSocket cho giá real-time
```typescript
// Connection: ws://localhost:8000/ws/stocks/VIC
// Message format
interface StockPriceUpdate {
  symbol: string;
  price: number;
  change_percent: number;
  change_amount: number;
  volume: string;
  timestamp: string;
}
```

### **2.8 Portfolio Performance APIs**

#### **GET /api/portfolio/performance**
Lấy hiệu suất danh mục theo thời gian
```typescript
// Query Parameters
interface GetPortfolioPerformanceQuery {
  period?: '1d' | '1w' | '1m' | '3m' | '6m' | '1y';
  from?: string;  // YYYY-MM-DD
  to?: string;    // YYYY-MM-DD
}

// Response
interface PortfolioPerformanceResponse {
  data: {
    date: string;
    portfolio_value: number;
    profit_loss: number;
    profit_percent: number;
    cash_balance: number;
  }[];
  summary: {
    total_return: number;
    annualized_return: number;
    volatility: number;
    sharpe_ratio: number;
    max_drawdown: number;
  };
}
```

#### **GET /api/portfolio/risk-analysis**
Phân tích rủi ro danh mục
```typescript
// Response
interface RiskAnalysisResponse {
  risk_level: 'low' | 'medium' | 'high';
  diversification_score: number;  // 0-100
  liquidity_score: number;        // 0-100
  concentration_risk: {
    top_5_holdings_percent: number;
    sector_concentration: {
      [sector: string]: number;
    };
  };
  recommendations: string[];
}
```

### **2.9 News & Analysis APIs**

#### **GET /api/stocks/:symbol/news**
Lấy tin tức cổ phiếu
```typescript
// Query Parameters
interface GetStockNewsQuery {
  limit?: number;          // Default: 10
  sentiment?: 'positive' | 'negative' | 'neutral';
  from?: string;           // YYYY-MM-DD
}

// Response
interface StockNewsResponse {
  data: {
    id: string;
    title: string;
    content: string;
    source: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    published_at: string;
  }[];
}
```

#### **GET /api/stocks/:symbol/ratings**
Lấy đánh giá nhà phân tích
```typescript
// Response
interface AnalystRatingsResponse {
  data: {
    firm_name: string;
    rating: 'buy' | 'hold' | 'sell';
    target_price: number;
    change_direction: 'up' | 'down' | 'unchanged';
    created_at: string;
  }[];
  consensus: {
    average_target: number;
    buy_ratings: number;
    hold_ratings: number;
    sell_ratings: number;
  };
}
```

#### **GET /api/stocks/:symbol/technical-analysis**
Lấy phân tích kỹ thuật
```typescript
// Response
interface TechnicalAnalysisResponse {
  rsi: number;
  macd: {
    value: number;
    signal: number;
    histogram: number;
  };
  moving_averages: {
    ma_20: number;
    ma_50: number;
    ma_200: number;
  };
  bollinger_bands: {
    upper: number;
    middle: number;
    lower: number;
  };
  support_resistance: {
    support: number;
    resistance: number;
  };
}
```

---

## 🔄 **3. Business Logic Requirements**

### **3.1 Trading Engine**

#### **Order Validation**
- Kiểm tra số dư tiền mặt đủ để mua
- Kiểm tra số lượng cổ phiếu có sẵn để bán
- Validate giá giao dịch trong khoảng hợp lệ
- Kiểm tra giờ giao dịch (9:00-15:00)

#### **Fee Calculation**
- Phí giao dịch: 0.15% trên tổng giá trị giao dịch
- Phí tối thiểu: 5,000 VND
- Phí tối đa: 500,000 VND

#### **Portfolio Update**
- Cập nhật số lượng cổ phiếu sau giao dịch
- Tính lại giá trung bình (average price)
- Cập nhật tổng giá trị đầu tư
- Tính lãi/lỗ real-time

#### **Balance Update**
- Trừ tiền mặt khi mua cổ phiếu
- Cộng tiền mặt khi bán cổ phiếu
- Cập nhật tổng tài sản
- Tính tỷ lệ lợi nhuận

### **3.2 Real-time Data Processing**

#### **Price Updates**
- Cập nhật giá cổ phiếu mỗi 5 phút
- Tính toán thay đổi giá và phần trăm
- Cập nhật volume giao dịch

#### **Portfolio Valuation**
- Tính giá trị danh mục hiện tại
- Cập nhật lãi/lỗ real-time
- Tính tỷ lệ lợi nhuận

### **3.3 Data Validation**

#### **Input Validation**
- Validate symbol cổ phiếu tồn tại
- Validate số lượng > 0
- Validate giá > 0
- Validate ngày tháng

#### **Business Rules**
- Mỗi user có tối đa 50 cổ phiếu trong danh mục
- Số dư tiền mặt không được âm
- Số lượng cổ phiếu không được âm

---

## 📊 **4. Data Seeding Requirements**

### **4.1 Stock Data**
```sql
-- Cần import dữ liệu 20+ cổ phiếu VN
INSERT INTO stocks (symbol, name, current_price, sector, ...) VALUES
('VIC', 'Tập đoàn Vingroup', 45000, 'Bất động sản', ...),
('VCB', 'Vietcombank', 85000, 'Ngân hàng', ...),
('VHM', 'Vinhomes', 32000, 'Bất động sản', ...),
-- ... thêm 17+ cổ phiếu khác
```

### **4.2 Historical Price Data**
```sql
-- Cần import dữ liệu giá 1 năm cho mỗi cổ phiếu
INSERT INTO stock_prices (stock_id, date, open_price, high_price, low_price, close_price, volume) VALUES
-- Dữ liệu giá hàng ngày trong 1 năm
```

### **4.3 Sample Data**
- **News data**: 50+ tin tức mẫu
- **Analyst ratings**: 20+ đánh giá mẫu
- **User portfolios**: Danh mục mẫu cho test
- **Transactions**: Lịch sử giao dịch mẫu

---

## 🔒 **5. Security & Performance**

### **5.1 Authentication & Authorization**
- JWT token validation cho tất cả API
- Role-based access control (admin/student)
- Rate limiting: 100 requests/minute/user

### **5.2 Data Security**
- Mã hóa password với bcrypt
- Validate input để tránh SQL injection
- Sanitize output data

### **5.3 Performance Optimization**
- Database indexing cho queries thường dùng
- Redis caching cho giá cổ phiếu
- Connection pooling
- Query optimization

### **5.4 Error Handling**
- Standardized error response format
- Logging cho debugging
- Graceful error handling

---

## 📝 **6. API Response Format**

### **6.1 Success Response**
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### **6.2 Error Response**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Số dư không đủ để thực hiện giao dịch",
    "details": {
      "required": 1000000,
      "available": 500000
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 🚀 **7. Deployment Requirements**

### **7.1 Environment Variables**
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=your-secret-key
API_BASE_URL=http://localhost:8000
```

### **7.2 Dependencies**
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Express.js
- Prisma ORM (recommended)

### **7.3 Monitoring**
- API response time monitoring
- Database query performance
- Error rate tracking
- User activity logging

---

## 📞 **8. Contact & Support**

- **Frontend Developer**: [Your Name]
- **Email**: [your-email@domain.com]
- **Project Repository**: [GitHub URL]
- **Documentation**: [Docs URL]

---

**Lưu ý**: Tài liệu này sẽ được cập nhật khi có thay đổi từ phía frontend. Vui lòng liên hệ để được hỗ trợ triển khai.
