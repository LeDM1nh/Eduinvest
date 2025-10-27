# 📊 YÊU CẦU BỔ SUNG API CHO CHI TIẾT CỔ PHIẾU

## 🎯 **MỤC TIÊU**
Bổ sung các API còn thiếu để hỗ trợ đầy đủ tính năng xem chi tiết cổ phiếu với hệ thống Red Flags giáo dục.

## 📋 **DANH SÁCH API CẦN BỔ SUNG**

### **1. API Lịch sử công ty**
#### **GET /api/stocks/{stockId}/company-history**
Lấy lịch sử phát triển của công ty

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "year": 2023,
      "event_title": "Mở rộng thị trường quốc tế",
      "event_description": "Ký kết hợp đồng với đối tác châu Âu, tăng doanh thu 15%",
      "event_type": "milestone",
      "is_red_flag": false,
      "red_flag_reason": null
    },
    {
      "id": "uuid",
      "year": 2020,
      "event_title": "Khủng hoảng tài chính",
      "event_description": "Báo lỗ 200 tỷ VND do ảnh hưởng COVID-19",
      "event_type": "crisis",
      "is_red_flag": true,
      "red_flag_reason": "Báo lỗ lớn do quản lý rủi ro kém, không có kế hoạch dự phòng cho khủng hoảng."
    }
  ]
}
```

### **2. API Thông tin công ty chi tiết**
#### **GET /api/stocks/{stockId}/company-info**
Lấy thông tin chi tiết về công ty

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "stock_id": "uuid",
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
}
```

### **3. API Ban lãnh đạo**
#### **GET /api/stocks/{stockId}/leadership**
Lấy danh sách ban lãnh đạo công ty

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "position": "Chủ tịch HĐQT",
      "name": "Nguyễn Văn A",
      "experience_years": 20,
      "is_red_flag": false,
      "red_flag_reason": null
    },
    {
      "id": "uuid",
      "position": "Tổng Giám đốc",
      "name": "Trần Thị B",
      "experience_years": 15,
      "is_red_flag": true,
      "red_flag_reason": "Tổng Giám đốc mới chỉ có 15 năm kinh nghiệm, ít hơn so với tiêu chuẩn thông thường cho vị trí này."
    }
  ]
}
```

### **4. API Báo cáo tài chính chi tiết**
#### **GET /api/stocks/{stockId}/financials**
Lấy báo cáo tài chính theo kỳ

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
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
      "id": "uuid",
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
}
```

### **5. API Tin tức với Red Flags**
#### **GET /api/stocks/{stockId}/news**
Lấy tin tức về cổ phiếu (đã có, cần bổ sung red flags)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "GAS công bố kết quả kinh doanh Q4/2023 tích cực",
      "content": "Tổng Công ty Khí Việt Nam công bố lợi nhuận Q4 tăng 12.5% so với cùng kỳ...",
      "source": "VnExpress",
      "published_at": "2024-01-15T10:30:00Z",
      "sentiment": "positive",
      "is_red_flag": false,
      "red_flag_reason": null
    },
    {
      "id": "uuid",
      "title": "CEO GAS từ chức đột ngột, thị trường lo ngại",
      "content": "Tổng Giám đốc Nguyễn Văn A từ chức đột ngột sau 5 năm lãnh đạo...",
      "source": "Tuổi Trẻ",
      "published_at": "2024-01-10T14:20:00Z",
      "sentiment": "negative",
      "is_red_flag": true,
      "red_flag_reason": "Thay đổi lãnh đạo đột ngột thường báo hiệu vấn đề nội bộ nghiêm trọng, có thể ảnh hưởng đến chiến lược và hiệu quả kinh doanh."
    }
  ]
}
```

### **6. API Đánh giá nhà phân tích với Red Flags**
#### **GET /api/stocks/{stockId}/ratings**
Lấy đánh giá nhà phân tích (đã có, cần bổ sung red flags)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "firm": "SSI Research",
      "rating": "buy",
      "target_price": 95000.00,
      "change_from_previous": "Tăng",
      "is_red_flag": false,
      "red_flag_reason": null
    },
    {
      "id": "uuid",
      "firm": "VCBS",
      "rating": "sell",
      "target_price": 75000.00,
      "change_from_previous": "Giảm",
      "is_red_flag": true,
      "red_flag_reason": "Nhà phân tích VCBS hạ rating xuống SELL với mục tiêu giá 75,000 VND, thấp hơn 15% so với giá hiện tại. Lý do: lo ngại về tình hình tài chính và thay đổi lãnh đạo."
    }
  ]
}
```

### **7. API Cổ đông với Red Flags**
#### **GET /api/stocks/{stockId}/shareholders**
Lấy thông tin cổ đông lớn

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "rank": 1,
      "name": "Công ty TNHH ABC",
      "shares": 150000000,
      "percentage": 15.0,
      "type": "institutional",
      "is_red_flag": false,
      "red_flag_reason": null
    },
    {
      "id": "uuid",
      "rank": 2,
      "name": "Ngân hàng XYZ",
      "shares": 120000000,
      "percentage": 12.0,
      "type": "institutional",
      "is_red_flag": true,
      "red_flag_reason": "Ngân hàng XYZ nắm giữ 12% cổ phiếu, có thể tạo áp lực bán khi cần thanh khoản. Rủi ro bán ồ ạt nếu ngân hàng gặp khó khăn tài chính."
    }
  ]
}
```

### **8. API Giao dịch nội bộ với Red Flags**
#### **GET /api/stocks/{stockId}/insider-trading**
Lấy giao dịch nội bộ gần đây

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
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
      "id": "uuid",
      "name": "Trần Thị B",
      "position": "CFO",
      "action": "sell",
      "shares": 50000,
      "price": 44000.00,
      "trading_date": "2024-01-10",
      "is_red_flag": true,
      "red_flag_reason": "CFO bán 50,000 cổ phiếu với giá 44,000 VND, thấp hơn giá thị trường. Đây là dấu hiệu xấu vì CFO thường có thông tin nội bộ tốt nhất về tình hình tài chính công ty."
    }
  ]
}
```

## 🗄️ **CẤU TRÚC DATABASE CẦN BỔ SUNG**

### **1. Bảng `stock_company_history` (MỚI)**
```sql
CREATE TABLE stock_company_history (
  id UUID PRIMARY KEY,
  stock_id UUID REFERENCES stocks(id),
  year INTEGER NOT NULL,
  event_title VARCHAR(200) NOT NULL,
  event_description TEXT,
  event_type VARCHAR(50), -- 'milestone', 'achievement', 'expansion', 'crisis'
  is_red_flag BOOLEAN DEFAULT false,
  red_flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **2. Cập nhật các bảng hiện có**
Cần thêm `is_red_flag` và `red_flag_reason` vào các bảng:
- `stock_news` (đã có)
- `stock_ratings` (đã có) 
- `stock_financials` (đã có)
- `stock_company_info` (đã có)
- `stock_leadership` (đã có)
- `stock_shareholders` (đã có)
- `stock_insider_trading` (đã có)

## 🎯 **MỤC ĐÍCH GIÁO DỤC**

### **Hệ thống Red Flags:**
1. **Khi học viên xem thông tin:** Hiển thị bình thường, không highlight red flags
2. **Khi học viên thua lỗ:** Hệ thống highlight các mục có `is_red_flag = true`
3. **Hiển thị `red_flag_reason`:** Giải thích chi tiết lý do tại sao đây là tín hiệu xấu
4. **Tạo bài học:** Học viên hiểu được những dấu hiệu đã bỏ qua

### **Ví dụ UI sau khi thua lỗ:**
```html
<!-- Báo cáo tài chính Q2/2023 -->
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

## 📅 **THỜI GIAN THỰC HIỆN**

**Ưu tiên cao:**
1. ✅ API Lịch sử công ty (`stock_company_history`)
2. ✅ API Thông tin công ty chi tiết (`stock_company_info`)
3. ✅ API Ban lãnh đạo (`stock_leadership`)

**Ưu tiên trung bình:**
4. ✅ API Báo cáo tài chính chi tiết (`stock_financials`)
5. ✅ API Cổ đông (`stock_shareholders`)
6. ✅ API Giao dịch nội bộ (`stock_insider_trading`)

**Ưu tiên thấp:**
7. ✅ Cập nhật API Tin tức (thêm red flags)
8. ✅ Cập nhật API Đánh giá (thêm red flags)

## 🔧 **GHI CHÚ KỸ THUẬT**

- **Authentication:** Tất cả API yêu cầu JWT token
- **Error Handling:** Sử dụng format lỗi chuẩn
- **Pagination:** Các API danh sách cần hỗ trợ phân trang
- **Sorting:** Hỗ trợ sắp xếp theo thời gian, tên, v.v.
- **Filtering:** Lọc theo `is_red_flag`, `event_type`, v.v.

## 📞 **LIÊN HỆ**

Nếu có thắc mắc về yêu cầu này, vui lòng liên hệ team Frontend để được hỗ trợ chi tiết.

**Happy Coding! 🚀**
