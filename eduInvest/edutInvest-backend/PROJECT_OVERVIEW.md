# EduInvest Backend - Project Overview

## 📋 **Tổng quan dự án**

EduInvest Backend là một hệ thống backend cho ứng dụng giáo dục đầu tư chứng khoán, được xây dựng bằng NestJS và PostgreSQL. Hệ thống cung cấp các API để quản lý người dùng, cổ phiếu, giao dịch, và phân tích đầu tư.

## 🏗️ **Kiến trúc hệ thống**

### **Tech Stack:**
- **Framework:** NestJS (Node.js)
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **Authentication:** JWT
- **Process Manager:** PM2
- **Language:** TypeScript

### **Cấu trúc thư mục:**
```
src/
├── admin/                 # Module quản trị
│   ├── admin.service.ts
│   ├── admin.controller.ts
│   ├── admin-analytics.service.ts
│   └── admin-stock-config.service.ts
├── auth/                  # Module xác thực
├── stock/                 # Module cổ phiếu
│   ├── entities/          # Database entities
│   ├── dto/              # Data Transfer Objects
│   ├── services/         # Business logic
│   └── controllers/      # API endpoints
├── user/                 # Module người dùng
└── main.ts              # Entry point
```

## 🗄️ **Database Schema**

### **Core Tables:**
- **users** - Thông tin người dùng (admin, students)
- **stocks** - Danh sách cổ phiếu
- **transactions** - Lịch sử giao dịch
- **user_portfolios** - Danh mục đầu tư
- **user_balances** - Số dư tài khoản
- **learning_records** - Hồ sơ học tập

### **Stock Data Tables:**
- **stock_prices** - Giá cổ phiếu theo thời gian
- **stock_news** - Tin tức cổ phiếu
- **analyst_ratings** - Đánh giá của chuyên gia
- **stock_financials** - Dữ liệu tài chính
- **stock_company_info** - Thông tin công ty
- **stock_leadership** - Ban lãnh đạo
- **stock_shareholders** - Cổ đông
- **stock_insider_trading** - Giao dịch nội bộ
- **stock_company_history** - Lịch sử công ty

## 👥 **User Roles**

### **Admin:**
- Quản lý học viên
- Cấu hình dữ liệu cổ phiếu
- Xem báo cáo phân tích
- Quản lý hệ thống

### **Student:**
- Thực hiện giao dịch mua/bán
- Xem danh mục đầu tư
- Học tập qua learning records
- Theo dõi hiệu suất đầu tư

## 🚀 **API Endpoints**

### **Authentication:**
- `POST /auth/login` - Đăng nhập
- `POST /auth/register` - Đăng ký
- `POST /auth/refresh` - Làm mới token

### **Stock Management:**
- `GET /stocks` - Danh sách cổ phiếu
- `GET /stocks/:id` - Chi tiết cổ phiếu
- `GET /stocks/:id/prices` - Lịch sử giá
- `GET /stocks/:id/news` - Tin tức cổ phiếu
- `GET /stocks/:id/financials` - Dữ liệu tài chính

### **Trading:**
- `POST /trading/buy` - Mua cổ phiếu
- `POST /trading/sell` - Bán cổ phiếu
- `GET /trading/portfolio` - Danh mục đầu tư
- `GET /trading/transactions` - Lịch sử giao dịch

### **Admin:**
- `GET /admin/users` - Danh sách người dùng
- `POST /admin/users` - Tạo người dùng
- `PUT /admin/users/:id` - Cập nhật người dùng
- `DELETE /admin/users/:id` - Xóa người dùng
- `GET /admin/analytics` - Báo cáo phân tích

## 📊 **Tính năng chính**

### **1. Quản lý cổ phiếu:**
- Danh sách 10 cổ phiếu VN (VIC, VCB, VHM, HPG, VRE, MSN, VNM, GAS, PLX, MWG)
- Dữ liệu giá theo thời gian
- Tin tức và phân tích
- Thông tin tài chính chi tiết

### **2. Hệ thống giao dịch:**
- Mua/bán cổ phiếu với phí giao dịch
- Quản lý danh mục đầu tư
- Theo dõi lãi/lỗ
- Lịch sử giao dịch

### **3. Hệ thống học tập:**
- Learning records cho mỗi giao dịch
- Phân loại red flags
- Ghi nhận chiến lược đầu tư
- Theo dõi tiến độ học tập

### **4. Phân tích và báo cáo:**
- Phân tích hiệu suất portfolio
- Sharpe ratio và các chỉ số tài chính
- Báo cáo lỗi phổ biến
- Khuyến nghị cải thiện

## 🔧 **Deployment**

### **Environment Variables:**
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=eduinvest

# Application
PORT=8100
NODE_ENV=production
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### **Deployment Scripts:**
- `deploy-simple.sh` - Deploy cơ bản
- `deploy-seed.sh` - Deploy với PM2
- `clean-database.sh` - Xóa database
- `clean-and-seed.sh` - Xóa và seed lại
- `setup-database.sh` - Thiết lập database

### **PM2 Configuration:**
```json
{
  "apps": [{
    "name": "eduinvest-backend",
    "script": "dist/main.js",
    "instances": 1,
    "exec_mode": "cluster",
    "env": {
      "NODE_ENV": "production"
    }
  }]
}
```

## 🌱 **Database Seeding**

### **Seeder Files:**
- `seed-admin.js` - Tạo admin user
- `seed-stocks.js` - Tạo 10 cổ phiếu
- `seed-all-students.js` - Tạo 10 học viên với portfolios
- `seed-detailed-stock-data.js` - Dữ liệu chi tiết GAS
- `seed-detailed-vcb-data.js` - Dữ liệu chi tiết VCB
- `seed-detailed-vic-data.js` - Dữ liệu chi tiết VIC
- `seed-transactions-and-learning.js` - Giao dịch và học tập

### **Default Data:**
- **Admin:** admin@eduinvest.com / admin123
- **Students:** student1@eduinvest.com đến student10@eduinvest.com / password123
- **Stocks:** 10 cổ phiếu VN với dữ liệu mẫu
- **Portfolios:** Mỗi student có 2-3 cổ phiếu với giao dịch

## 📈 **Performance & Monitoring**

### **Key Metrics:**
- Response time < 200ms
- Database connection pooling
- Error rate < 1%
- Uptime > 99.9%

### **Logging:**
- Application logs
- Error tracking
- Performance monitoring
- Database query logs

## 🔒 **Security**

### **Authentication:**
- JWT tokens
- Password hashing (bcrypt)
- Role-based access control

### **Data Protection:**
- Input validation
- SQL injection prevention
- XSS protection
- CORS configuration

## 🧪 **Testing**

### **Test Types:**
- Unit tests (Jest)
- Integration tests
- E2E tests
- API tests

### **Test Commands:**
```bash
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage report
```

## 📚 **Documentation**

### **API Documentation:**
- Swagger/OpenAPI
- Postman collection
- API examples

### **Code Documentation:**
- JSDoc comments
- README files
- Architecture diagrams

## 🚀 **Getting Started**

### **Prerequisites:**
- Node.js 18+
- PostgreSQL 12+
- npm/yarn

### **Installation:**
```bash
# Clone repository
git clone https://github.com/ignitechvn/eduinvesthub.git

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Run database migrations
npm run typeorm:run-migrations

# Seed data
npm run seed

# Start development
npm run start:dev
```

### **Production Deployment:**
```bash
# Build application
npm run build

# Start with PM2
pm2 start ecosystem.config.js

# Or use deploy script
./deploy-simple.sh
```

## 📞 **Support & Contact**

- **Repository:** https://github.com/ignitechvn/eduinvesthub
- **Documentation:** [Project Wiki]
- **Issues:** [GitHub Issues]
- **Email:** support@ignitech.vn

---

**Version:** 1.0.0  
**Last Updated:** 2024-10-24  
**Maintainer:** Ignitech Team
