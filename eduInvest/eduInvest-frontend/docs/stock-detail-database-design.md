# 📊 THIẾT KẾ CƠ SỞ DỮ LIỆU CHI TIẾT CỔ PHIẾU VỚI HỆ THỐNG RED FLAGS

## 🎯 **MỤC TIÊU**
Thiết kế cơ sở dữ liệu để lưu trữ thông tin chi tiết cổ phiếu với hệ thống đánh dấu "Tín hiệu xấu" (Red Flags) nhằm giáo dục học viên về rủi ro đầu tư.

## 🗄️ **CẤU TRÚC CƠ SỞ DỮ LIỆU**

### **1. Bảng `stocks` (Thông tin cơ bản cổ phiếu)**
```sql
CREATE TABLE stocks (
  id UUID PRIMARY KEY,
  symbol VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  current_price DECIMAL(15,2),
  change_percent DECIMAL(8,4),
  change_amount DECIMAL(15,2),
  volume VARCHAR(20),
  market_cap VARCHAR(20),
  pe_ratio DECIMAL(8,2),
  pb_ratio DECIMAL(8,2),
  eps DECIMAL(15,2),
  roe DECIMAL(8,2),
  beta DECIMAL(8,2),
  dividend DECIMAL(15,2),
  dividend_yield DECIMAL(8,2),
  sector VARCHAR(100),
  industry VARCHAR(100),
  exchange VARCHAR(10),
  high_52w DECIMAL(15,2),
  low_52w DECIMAL(15,2),
  avg_volume VARCHAR(20),
  shares_outstanding VARCHAR(20),
  float_shares VARCHAR(20),
  insider_ownership DECIMAL(8,2),
  institutional_ownership DECIMAL(8,2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **2. Bảng `stock_financials` (Báo cáo tài chính)**
```sql
CREATE TABLE stock_financials (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  period VARCHAR(20) NOT NULL, -- Q4 2023, 2023, etc.
  period_type VARCHAR(10) NOT NULL, -- 'quarterly', 'yearly'
  revenue DECIMAL(15,2),
  profit DECIMAL(15,2),
  eps DECIMAL(15,2),
  growth_percent DECIMAL(8,2),
  current_assets DECIMAL(15,2),
  long_term_assets DECIMAL(15,2),
  total_assets DECIMAL(15,2),
  short_term_debt DECIMAL(15,2),
  long_term_debt DECIMAL(15,2),
  equity DECIMAL(15,2),
  operating_cash_flow DECIMAL(15,2),
  investing_cash_flow DECIMAL(15,2),
  financing_cash_flow DECIMAL(15,2),
  net_cash_change DECIMAL(15,2),
  roe DECIMAL(8,2),
  roa DECIMAL(8,2),
  debt_equity_ratio DECIMAL(8,2),
  current_ratio DECIMAL(8,2),
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **3. Bảng `stock_news` (Tin tức cổ phiếu)**
```sql
CREATE TABLE stock_news (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  title TEXT NOT NULL,
  content TEXT,
  source VARCHAR(100),
  published_at TIMESTAMP,
  sentiment VARCHAR(20), -- 'positive', 'negative', 'neutral'
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **4. Bảng `stock_ratings` (Đánh giá nhà phân tích)**
```sql
CREATE TABLE stock_ratings (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  firm VARCHAR(100) NOT NULL,
  rating VARCHAR(20) NOT NULL, -- 'buy', 'hold', 'sell'
  target_price DECIMAL(15,2),
  change_from_previous VARCHAR(50), -- 'Tăng', 'Giảm', 'Giữ nguyên'
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **5. Bảng `stock_company_info` (Thông tin công ty)**
```sql
CREATE TABLE stock_company_info (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  full_name VARCHAR(300),
  founded_year INTEGER,
  headquarters VARCHAR(200),
  website VARCHAR(200),
  phone VARCHAR(20),
  tax_code VARCHAR(20),
  listing_date DATE,
  charter_capital DECIMAL(15,2),
  par_value DECIMAL(15,2),
  registration_date DATE,
  licensing_authority VARCHAR(200),
  status VARCHAR(50),
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **6. Bảng `stock_leadership` (Ban lãnh đạo)**
```sql
CREATE TABLE stock_leadership (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  position VARCHAR(100) NOT NULL,
  name VARCHAR(100) NOT NULL,
  experience_years INTEGER,
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **7. Bảng `stock_shareholders` (Thông tin cổ đông)**
```sql
CREATE TABLE stock_shareholders (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  rank INTEGER,
  name VARCHAR(200) NOT NULL,
  shares BIGINT,
  percentage DECIMAL(8,2),
  type VARCHAR(20), -- 'institutional', 'individual'
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **8. Bảng `stock_insider_trading` (Giao dịch nội bộ)**
```sql
CREATE TABLE stock_insider_trading (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  name VARCHAR(100) NOT NULL,
  position VARCHAR(100),
  action VARCHAR(20), -- 'buy', 'sell'
  shares BIGINT,
  price DECIMAL(15,2),
  trading_date DATE,
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 📊 **DỮ LIỆU MẪU CHI TIẾT**

### **1. Dữ liệu mẫu `stocks` (Cổ phiếu GAS)**
```json
{
  "id": "63550031-673d-45fd-ab2b-2a434a31c043",
  "symbol": "GAS",
  "name": "Tổng Công ty Khí Việt Nam",
  "current_price": 89000.00,
  "change_percent": -2.10,
  "change_amount": -1910.00,
  "volume": "1.5M",
  "market_cap": "80100000000",
  "pe_ratio": 14.70,
  "pb_ratio": 1.90,
  "eps": 6054.00,
  "roe": 12.90,
  "beta": 1.00,
  "dividend": 4000.00,
  "dividend_yield": 4.50,
  "sector": "Năng lượng",
  "industry": "Khí đốt",
  "exchange": "HOSE",
  "high_52w": 95000.00,
  "low_52w": 78000.00,
  "avg_volume": "1.3M",
  "shares_outstanding": "900000000",
  "float_shares": "675000000",
  "insider_ownership": 25.00,
  "institutional_ownership": 35.00,
  "is_active": true,
  "created_at": "2025-10-16T04:22:03.789Z",
  "updated_at": "2025-10-16T04:22:03.789Z"
}
```

### **2. Dữ liệu mẫu `stock_financials` (Báo cáo tài chính)**
```json
[
  {
    "id": "f1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "period": "Q4 2023",
    "period_type": "quarterly",
    "revenue": 1250.00,
    "profit": 180.00,
    "eps": 1800.00,
    "growth_percent": 12.5,
    "current_assets": 2500.00,
    "long_term_assets": 4200.00,
    "total_assets": 6700.00,
    "short_term_debt": 1800.00,
    "long_term_debt": 2200.00,
    "equity": 2700.00,
    "operating_cash_flow": 450.00,
    "investing_cash_flow": -320.00,
    "financing_cash_flow": 150.00,
    "net_cash_change": 280.00,
    "roe": 12.5,
    "roa": 8.2,
    "debt_equity_ratio": 1.48,
    "current_ratio": 1.39,
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "f2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "period": "Q3 2023",
    "period_type": "quarterly",
    "revenue": 1180.00,
    "profit": 165.00,
    "eps": 1650.00,
    "growth_percent": 8.3,
    "current_assets": 2400.00,
    "long_term_assets": 4100.00,
    "total_assets": 6500.00,
    "short_term_debt": 1900.00,
    "long_term_debt": 2100.00,
    "equity": 2500.00,
    "operating_cash_flow": 420.00,
    "investing_cash_flow": -280.00,
    "financing_cash_flow": 120.00,
    "net_cash_change": 260.00,
    "roe": 11.8,
    "roa": 7.9,
    "debt_equity_ratio": 1.60,
    "current_ratio": 1.26,
    "is_red_flag": true,
    "red_flag_reason": "Tỷ lệ nợ/vốn chủ sở hữu tăng lên 1.60, vượt ngưỡng an toàn 1.5. Current ratio giảm xuống 1.26, dấu hiệu khó khăn thanh khoản ngắn hạn."
  },
  {
    "id": "f3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "period": "Q2 2023",
    "period_type": "quarterly",
    "revenue": 1120.00,
    "profit": -50.00,
    "eps": -500.00,
    "growth_percent": -4.5,
    "current_assets": 2200.00,
    "long_term_assets": 4000.00,
    "total_assets": 6200.00,
    "short_term_debt": 2000.00,
    "long_term_debt": 2000.00,
    "equity": 2200.00,
    "operating_cash_flow": 380.00,
    "investing_cash_flow": -250.00,
    "financing_cash_flow": 80.00,
    "net_cash_change": 210.00,
    "roe": -2.3,
    "roa": -0.8,
    "debt_equity_ratio": 1.82,
    "current_ratio": 1.10,
    "is_red_flag": true,
    "red_flag_reason": "Báo lỗ 50 tỷ VND, ROE âm -2.3%, ROA âm -0.8%. Tỷ lệ nợ/vốn chủ sở hữu cao 1.82, current ratio thấp 1.10. Dấu hiệu suy thoái tài chính nghiêm trọng."
  }
]
```

### **3. Dữ liệu mẫu `stock_news` (Tin tức)**
```json
[
  {
    "id": "n1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "title": "GAS công bố kết quả kinh doanh Q4/2023 tích cực",
    "content": "Tổng Công ty Khí Việt Nam công bố lợi nhuận Q4 tăng 12.5% so với cùng kỳ...",
    "source": "VnExpress",
    "published_at": "2024-01-15T10:30:00Z",
    "sentiment": "positive",
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "n2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "title": "CEO GAS từ chức đột ngột, thị trường lo ngại",
    "content": "Tổng Giám đốc Nguyễn Văn A từ chức đột ngột sau 5 năm lãnh đạo...",
    "source": "Tuổi Trẻ",
    "published_at": "2024-01-10T14:20:00Z",
    "sentiment": "negative",
    "is_red_flag": true,
    "red_flag_reason": "Thay đổi lãnh đạo đột ngột thường báo hiệu vấn đề nội bộ nghiêm trọng, có thể ảnh hưởng đến chiến lược và hiệu quả kinh doanh."
  },
  {
    "id": "n3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "title": "GAS bị phạt 200 tỷ VND do vi phạm môi trường",
    "content": "Cơ quan chức năng phát hiện GAS xả thải vượt quy chuẩn...",
    "source": "Thanh Niên",
    "published_at": "2024-01-05T09:15:00Z",
    "sentiment": "negative",
    "is_red_flag": true,
    "red_flag_reason": "Vi phạm môi trường nghiêm trọng, bị phạt 200 tỷ VND sẽ ảnh hưởng trực tiếp đến lợi nhuận và uy tín công ty. Có thể dẫn đến các vụ kiện tụng khác."
  }
]
```

### **4. Dữ liệu mẫu `stock_ratings` (Đánh giá nhà phân tích)**
```json
[
  {
    "id": "r1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "firm": "SSI Research",
    "rating": "buy",
    "target_price": 95000.00,
    "change_from_previous": "Tăng",
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "r2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "firm": "VCBS",
    "rating": "sell",
    "target_price": 75000.00,
    "change_from_previous": "Giảm",
    "is_red_flag": true,
    "red_flag_reason": "Nhà phân tích VCBS hạ rating xuống SELL với mục tiêu giá 75,000 VND, thấp hơn 15% so với giá hiện tại. Lý do: lo ngại về tình hình tài chính và thay đổi lãnh đạo."
  },
  {
    "id": "r3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "firm": "HSC",
    "rating": "hold",
    "target_price": 85000.00,
    "change_from_previous": "Giữ nguyên",
    "is_red_flag": false,
    "red_flag_reason": null
  }
]
```

### **5. Dữ liệu mẫu `stock_company_info` (Thông tin công ty)**
```json
{
  "id": "c1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
  "full_name": "Tổng Công ty Khí Việt Nam - Công ty Cổ phần",
  "founded_year": 1995,
  "headquarters": "123 Đường ABC, Quận 1, TP.HCM",
  "website": "https://gas.com.vn",
  "phone": "+84 28 1234 5678",
  "tax_code": "0123456789",
  "listing_date": "2021-03-15",
  "charter_capital": 1000000000000.00,
  "par_value": 10000.00,
  "registration_date": "1995-01-01",
  "licensing_authority": "Sở Kế hoạch và Đầu tư TP.HCM",
  "status": "Đang hoạt động",
  "is_red_flag": false,
  "red_flag_reason": null
}
```

### **6. Dữ liệu mẫu `stock_leadership` (Ban lãnh đạo)**
```json
[
  {
    "id": "l1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "position": "Chủ tịch HĐQT",
    "name": "Nguyễn Văn A",
    "experience_years": 20,
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "l2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "position": "Tổng Giám đốc",
    "name": "Trần Thị B",
    "experience_years": 15,
    "is_red_flag": true,
    "red_flag_reason": "Tổng Giám đốc mới chỉ có 15 năm kinh nghiệm, ít hơn so với tiêu chuẩn thông thường cho vị trí này. Có thể thiếu kinh nghiệm xử lý các tình huống phức tạp."
  },
  {
    "id": "l3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "position": "Giám đốc Tài chính",
    "name": "Lê Văn C",
    "experience_years": 8,
    "is_red_flag": true,
    "red_flag_reason": "CFO chỉ có 8 năm kinh nghiệm, quá ít cho vị trí quan trọng này. Có thể dẫn đến sai sót trong quản lý tài chính và báo cáo."
  }
]
```

### **7. Dữ liệu mẫu `stock_shareholders` (Cổ đông)**
```json
[
  {
    "id": "s1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "rank": 1,
    "name": "Công ty TNHH ABC",
    "shares": 150000000,
    "percentage": 15.0,
    "type": "institutional",
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "s2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "rank": 2,
    "name": "Ngân hàng XYZ",
    "shares": 120000000,
    "percentage": 12.0,
    "type": "institutional",
    "is_red_flag": true,
    "red_flag_reason": "Ngân hàng XYZ nắm giữ 12% cổ phiếu, có thể tạo áp lực bán khi cần thanh khoản. Rủi ro bán ồ ạt nếu ngân hàng gặp khó khăn tài chính."
  },
  {
    "id": "s3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "rank": 4,
    "name": "Nguyễn Văn A",
    "shares": 80000000,
    "percentage": 8.0,
    "type": "individual",
    "is_red_flag": true,
    "red_flag_reason": "Cá nhân nắm giữ 8% cổ phiếu là tỷ lệ cao, tạo rủi ro tập trung quyền sở hữu. Nếu cá nhân này bán sẽ ảnh hưởng lớn đến giá cổ phiếu."
  }
]
```

### **8. Dữ liệu mẫu `stock_insider_trading` (Giao dịch nội bộ)**
```json
[
  {
    "id": "i1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "name": "Nguyễn Văn A",
    "position": "CEO",
    "action": "buy",
    "shares": 10000,
    "price": 45000.00,
    "trading_date": "2024-01-15",
    "is_red_flag": false,
    "red_flag_reason": null
  },
  {
    "id": "i2a3b4c5-d6e7-8901-bcde-f23456789012",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "name": "Trần Thị B",
    "position": "CFO",
    "action": "sell",
    "shares": 50000,
    "price": 44000.00,
    "trading_date": "2024-01-10",
    "is_red_flag": true,
    "red_flag_reason": "CFO bán 50,000 cổ phiếu với giá 44,000 VND, thấp hơn giá thị trường. Đây là dấu hiệu xấu vì CFO thường có thông tin nội bộ tốt nhất về tình hình tài chính công ty."
  },
  {
    "id": "i3a4b5c6-d7e8-9012-cdef-345678901234",
    "stock_id": "63550031-673d-45fd-ab2b-2a434a31c043",
    "name": "Lê Văn C",
    "position": "CTO",
    "action": "sell",
    "shares": 30000,
    "price": 43000.00,
    "trading_date": "2024-01-05",
    "is_red_flag": true,
    "red_flag_reason": "CTO bán 30,000 cổ phiếu ngay trước khi có tin CEO từ chức. Có thể là giao dịch dựa trên thông tin nội bộ, báo hiệu vấn đề nghiêm trọng trong công ty."
  }
]
```

## 🎯 **CÁCH THỨC HOẠT ĐỘNG**

### **1. Khi Admin nhập dữ liệu:**
- Đánh dấu `is_red_flag = true` cho các thông tin có vấn đề
- Nhập `red_flag_reason` giải thích chi tiết lý do

### **2. Khi Học viên xem thông tin:**
- Hiển thị bình thường, không highlight red flags
- Học viên có thể đầu tư dựa trên thông tin này

### **3. Khi Học viên thua lỗ:**
- Hệ thống highlight các mục có `is_red_flag = true`
- Hiển thị `red_flag_reason` để học viên hiểu lý do thua lỗ
- Tạo bài học từ những tín hiệu xấu đã bỏ qua

### **4. Ví dụ UI sau khi thua lỗ:**
```html
<!-- Thông tin tài chính Q2/2023 -->
<div class="financial-item red-flag">
  <span class="red-flag-icon">⚠️</span>
  <span>Q2 2023: Lỗ 50 tỷ VND</span>
  <div class="red-flag-reason">
    Báo lỗ 50 tỷ VND, ROE âm -2.3%, ROA âm -0.8%. 
    Tỷ lệ nợ/vốn chủ sở hữu cao 1.82, current ratio thấp 1.10. 
    Dấu hiệu suy thoái tài chính nghiêm trọng.
  </div>
</div>
```

## 📈 **LỢI ÍCH GIÁO DỤC**

1. **Học viên hiểu rõ rủi ro** thông qua các tín hiệu xấu thực tế
2. **Phân tích hậu quả** của việc bỏ qua red flags
3. **Rút kinh nghiệm** cho các giao dịch tương lai
4. **Nâng cao kỹ năng** phân tích tài chính và đánh giá rủi ro

## 🔧 **IMPLEMENTATION NOTES**

- Sử dụng `BOOLEAN` cho `is_red_flag` để tối ưu performance
- `red_flag_reason` sử dụng `TEXT` để lưu trữ mô tả chi tiết
- Tạo index trên `stock_id` và `is_red_flag` để query nhanh
- Có thể thêm trường `red_flag_severity` (1-5) để phân loại mức độ nghiêm trọng
