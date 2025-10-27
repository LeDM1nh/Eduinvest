# 📚 **TÀI LIỆU TỔNG QUAN DỰ ÁN EDUINVEST**

## 🎯 **GIỚI THIỆU DỰ ÁN**

**EduInvest** là một nền tảng giáo dục đầu tư chứng khoán được xây dựng bằng React.js, nhằm mục đích giúp học viên học tập và thực hành đầu tư trong môi trường an toàn với dữ liệu thực tế từ thị trường chứng khoán Việt Nam.

### **Mục tiêu chính:**
- 🎓 **Giáo dục**: Cung cấp kiến thức đầu tư thực tế
- 💰 **Thực hành**: Mô phỏng giao dịch với tiền ảo
- 📊 **Phân tích**: Hệ thống Red Flags để học hỏi từ sai lầm
- 📈 **Theo dõi**: Dashboard quản lý danh mục đầu tư

---

## 🏗️ **KIẾN TRÚC HỆ THỐNG**

### **Frontend (React.js)**
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Library**: Ant Design 5
- **Charts**: Chart.js + Recharts
- **Routing**: React Router DOM
- **State Management**: React Hooks + Context API

### **Backend Integration**
- **API**: RESTful API với JWT Authentication
- **Real-time**: WebSocket cho cập nhật giá real-time
- **Database**: PostgreSQL với Prisma ORM
- **Caching**: Redis cho performance

---

## 👥 **PHÂN QUYỀN NGƯỜI DÙNG**

### **1. Học viên (Student)**
- 📊 Xem danh mục đầu tư cá nhân
- 💹 Giao dịch mua/bán cổ phiếu
- 📈 Theo dõi hiệu suất đầu tư
- 📰 Xem tin tức và phân tích cổ phiếu
- ⚠️ Học hỏi từ hệ thống Red Flags
- 📋 Xem lịch sử giao dịch

### **2. Quản trị viên (Admin)**
- 👥 Quản lý học viên
- 📈 Quản lý cổ phiếu và dữ liệu thị trường
- 📊 Xem báo cáo và thống kê tổng quan
- ⚙️ Cấu hình hệ thống
- 📝 Quản lý nội dung giáo dục

---

## 🚀 **TÍNH NĂNG CHÍNH**

### **1. Dashboard Học viên**
- **Thống kê tổng quan**: Số dư, tổng tài sản, lợi nhuận
- **Danh mục đầu tư**: Hiển thị cổ phiếu đang sở hữu
- **Biểu đồ hiệu suất**: Theo dõi lãi/lỗ theo thời gian
- **Thị trường cổ phiếu**: Danh sách cổ phiếu có sẵn để giao dịch

### **2. Chi tiết Cổ phiếu**
- **Thông tin cơ bản**: Giá, thay đổi, vốn hóa, khối lượng
- **Biểu đồ giá**: Lịch sử giá theo thời gian
- **Tin tức**: Tin tức liên quan đến cổ phiếu
- **Đánh giá nhà phân tích**: Ratings và target price
- **Thông tin công ty**: Lịch sử, ban lãnh đạo, tài chính
- **Giao dịch nội bộ**: Theo dõi giao dịch của insiders

### **3. Hệ thống Red Flags**
- **Phân tích rủi ro**: Highlight các dấu hiệu xấu
- **Giáo dục**: Giải thích lý do tại sao đây là tín hiệu xấu
- **Học hỏi**: Học viên hiểu được những dấu hiệu đã bỏ qua
- **Cải thiện**: Rút kinh nghiệm cho lần đầu tư tiếp theo

### **4. Giao dịch**
- **Mua cổ phiếu**: Giao dịch mua với validation đầy đủ
- **Bán cổ phiếu**: Giao dịch bán với kiểm tra số lượng
- **Lịch sử giao dịch**: Theo dõi tất cả giao dịch đã thực hiện
- **Phí giao dịch**: Tính toán phí giao dịch tự động

### **5. Phân tích và Báo cáo**
- **Phân tích hiệu suất**: Đánh giá kết quả đầu tư
- **Phân tích tâm lý**: Đánh giá hành vi giao dịch
- **Xếp hạng**: So sánh với các học viên khác
- **Khuyến nghị**: Gợi ý cải thiện chiến lược

### **6. Quản lý Admin**
- **Quản lý học viên**: Thêm, sửa, xóa học viên
- **Quản lý cổ phiếu**: Cập nhật dữ liệu thị trường
- **Báo cáo tổng quan**: Thống kê toàn hệ thống
- **Cấu hình hệ thống**: Thiết lập các tham số

---

## 🗂️ **CẤU TRÚC DỰ ÁN**

```
src/
├── components/           # Các component tái sử dụng
│   ├── admin/           # Component dành cho admin
│   ├── analysis/        # Component phân tích
│   └── stock-configuration/ # Cấu hình cổ phiếu
├── pages/               # Các trang chính
│   ├── StudentDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── StockMarket.tsx
│   ├── StockDetail.tsx
│   └── TradingHistory.tsx
├── hooks/               # Custom hooks
│   └── useApi.ts        # API integration hooks
├── services/            # API services
│   └── api.ts           # API client
├── contexts/            # React contexts
├── config/              # Cấu hình
├── utils/               # Utilities
└── styles/              # CSS styles
```

---

## 🔌 **TÍCH HỢP API**

### **API Endpoints chính:**
- **Stocks**: `/api/stocks` - Quản lý cổ phiếu
- **Portfolio**: `/api/portfolio` - Danh mục đầu tư
- **Trading**: `/api/trading` - Giao dịch
- **User**: `/api/profile` - Quản lý người dùng
- **Analytics**: `/api/analytics` - Phân tích và báo cáo

### **Tính năng API:**
- ✅ **Authentication**: JWT token-based
- ✅ **Real-time**: WebSocket cho giá real-time
- ✅ **Caching**: Redis caching cho performance
- ✅ **Error Handling**: Xử lý lỗi toàn diện
- ✅ **Validation**: Input validation đầy đủ

---

## 🎨 **THIẾT KẾ UI/UX**

### **Design System:**
- **Color Palette**: Màu chủ đạo #38576b (xanh navy)
- **Typography**: Inter, Poppins font family
- **Components**: Ant Design 5 với customization
- **Icons**: Lucide React icons
- **Charts**: Chart.js + Recharts

### **Responsive Design:**
- 📱 **Mobile**: Tối ưu cho điện thoại
- 💻 **Tablet**: Layout phù hợp cho tablet
- 🖥️ **Desktop**: Giao diện đầy đủ cho desktop

---

## 📊 **DỮ LIỆU VÀ PHÂN TÍCH**

### **Dữ liệu thị trường:**
- **20+ cổ phiếu VN**: VIC, VCB, VHM, FPT, etc.
- **Lịch sử giá**: Dữ liệu giá 1 năm
- **Tin tức**: Tin tức real-time từ các nguồn
- **Phân tích**: Đánh giá từ các công ty chứng khoán

### **Hệ thống Red Flags:**
- **Tài chính**: ROE âm, nợ cao, lỗ liên tục
- **Lãnh đạo**: Thay đổi đột ngột, kinh nghiệm ít
- **Tin tức**: Tin xấu, scandal, khủng hoảng
- **Giao dịch**: Insider bán ồ ạt

---

## 🔧 **CÔNG NGHỆ SỬ DỤNG**

### **Frontend Stack:**
```json
{
  "react": "^18.2.0",
  "typescript": "^5.2.2",
  "vite": "^5.0.8",
  "antd": "^5.12.8",
  "chart.js": "^4.5.1",
  "recharts": "^3.2.1",
  "react-router-dom": "^6.20.1"
}
```

### **Development Tools:**
- **ESLint**: Code linting
- **TypeScript**: Type safety
- **Vite**: Fast build tool
- **Hot Reload**: Development experience

---

## 🚀 **CÁCH CHẠY DỰ ÁN**

### **1. Cài đặt dependencies:**
```bash
npm install
```

### **2. Cấu hình environment:**
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000/ws
```

### **3. Chạy development server:**
```bash
npm run dev
```

### **4. Build cho production:**
```bash
npm run build
```

---

## 📈 **ROADMAP PHÁT TRIỂN**

### **Phase 1: Core Features (Hoàn thành)**
- ✅ Authentication & Authorization
- ✅ Stock Market & Trading
- ✅ Portfolio Management
- ✅ Basic Analytics

### **Phase 2: Advanced Features (Đang phát triển)**
- 🔄 Red Flags System
- 🔄 Advanced Analytics
- 🔄 Real-time Updates
- 🔄 Mobile Optimization

### **Phase 3: Future Features (Kế hoạch)**
- 📋 AI-powered Recommendations
- 📋 Social Trading
- 📋 Advanced Charting
- 📋 Mobile App

---

## 🎯 **MỤC TIÊU GIÁO DỤC**

### **Học viên sẽ học được:**
1. **Phân tích cơ bản**: Đọc báo cáo tài chính, đánh giá công ty
2. **Phân tích kỹ thuật**: Đọc biểu đồ, nhận diện xu hướng
3. **Quản lý rủi ro**: Đa dạng hóa danh mục, quản lý vốn
4. **Tâm lý đầu tư**: Kiểm soát cảm xúc, kỷ luật giao dịch
5. **Học từ sai lầm**: Hệ thống Red Flags giúp rút kinh nghiệm

### **Phương pháp giáo dục:**
- **Learning by Doing**: Học thông qua thực hành
- **Gamification**: Điểm số, xếp hạng, thành tích
- **Feedback Loop**: Phản hồi ngay lập tức
- **Social Learning**: Học từ cộng đồng

---

## 📞 **LIÊN HỆ VÀ HỖ TRỢ**

### **Team Development:**
- **Frontend Developer**: [Tên developer]
- **Backend Developer**: [Tên developer]
- **UI/UX Designer**: [Tên designer]
- **Project Manager**: [Tên PM]

### **Tài liệu kỹ thuật:**
- **API Documentation**: `/docs/api/`
- **Database Schema**: `/docs/database/`
- **Component Library**: `/docs/components/`
- **Deployment Guide**: `/docs/deployment/`

### **Repository:**
- **GitHub**: [Repository URL]
- **Documentation**: [Docs URL]
- **Issues**: [Issues URL]

---

## 📝 **GHI CHÚ QUAN TRỌNG**

### **Bảo mật:**
- Tất cả dữ liệu giao dịch được mã hóa
- JWT token có thời hạn và refresh tự động
- Input validation đầy đủ để tránh injection attacks

### **Performance:**
- Lazy loading cho các component lớn
- Caching API responses
- Optimized bundle size
- CDN cho static assets

### **Scalability:**
- Microservices architecture ready
- Database sharding support
- Load balancing ready
- Container deployment ready

---

**EduInvest** - Nơi học tập đầu tư thông minh và an toàn! 🚀📈

*Tài liệu này được cập nhật lần cuối: [Ngày hiện tại]*
