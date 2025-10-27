# Tài liệu API - Quản lý Học viên

## Tổng quan
Tài liệu này mô tả các API cần thiết cho chức năng quản lý học viên trong hệ thống eduInvest. Các API này cho phép admin thêm, xem, sửa, xóa và quản lý thông tin học viên.

## Database Schema

### Bảng Users (Học viên)
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    birthday INTEGER, -- Năm sinh (VD: 2000)
    role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at);
```

## API Endpoints

### 1. Lấy danh sách học viên

**Endpoint:** `GET /api/admin/students`

**Query Parameters:**
- `page` (optional): Số trang (default: 1)
- `limit` (optional): Số lượng per page (default: 10)
- `search` (optional): Tìm kiếm theo tên hoặc email
- `status` (optional): Lọc theo trạng thái (active, inactive, pending)
- `sort` (optional): Sắp xếp (name, email, createdAt)
- `order` (optional): Thứ tự (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "id": "uuid",
        "email": "student1@example.com",
        "name": "Nguyễn Văn A",
        "phone": "+84123456789",
        "birthday": 2000,
        "role": "student",
        "status": "active",
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "total_pages": 10
    }
  }
}
```

### 2. Lấy thông tin chi tiết học viên

**Endpoint:** `GET /api/admin/students/{id}`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "student1@example.com",
    "name": "Nguyễn Văn A",
    "phone": "+84123456789",
    "birthday": 2000,
    "role": "student",
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z",
    "statistics": {
      "total_investments": 5,
      "total_amount": 10000000,
      "current_balance": 5000000,
      "last_login": "2024-01-20T15:30:00Z"
    }
  }
}
```

### 3. Thêm học viên mới

**Endpoint:** `POST /api/admin/students`

**Request Body:**
```json
{
  "email": "student1@example.com",
  "name": "Nguyễn Văn A",
  "phone": "+84123456789",
  "birthday": 2000,
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "student1@example.com",
    "name": "Nguyễn Văn A",
    "phone": "+84123456789",
    "birthday": 2000,
    "role": "student",
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  },
  "message": "Học viên đã được thêm thành công"
}
```

### 4. Cập nhật thông tin học viên

**Endpoint:** `PUT /api/admin/students/{id}`

**Request Body:**
```json
{
  "name": "Nguyễn Văn B",
  "phone": "+84123456790",
  "birthday": 2001,
  "status": "inactive"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "student1@example.com",
    "name": "Nguyễn Văn B",
    "phone": "+84123456790",
    "birthday": 2001,
    "role": "student",
    "status": "inactive",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-20T15:30:00Z"
  },
  "message": "Thông tin học viên đã được cập nhật"
}
```

### 5. Xóa học viên

**Endpoint:** `DELETE /api/admin/students/{id}`

**Response:**
```json
{
  "success": true,
  "message": "Học viên đã được xóa thành công"
}
```

### 6. Thay đổi trạng thái học viên

**Endpoint:** `PATCH /api/admin/students/{id}/status`

**Request Body:**
```json
{
  "status": "inactive"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "inactive",
    "updated_at": "2024-01-20T15:30:00Z"
  },
  "message": "Trạng thái học viên đã được cập nhật"
}
```

### 7. Lấy thống kê học viên

**Endpoint:** `GET /api/admin/students/statistics`

**Response:**
```json
{
  "success": true,
  "data": {
    "total_students": 150,
    "active_students": 120,
    "inactive_students": 20,
    "pending_students": 10,
    "new_students_this_month": 25,
    "students_by_age_group": {
      "18-25": 45,
      "26-35": 60,
      "36-45": 30,
      "46+": 15
    },
    "students_by_status": {
      "active": 120,
      "inactive": 20,
      "pending": 10
    }
  }
}
```

## Validation Rules

### Thêm/Cập nhật học viên
- **email**: Required, valid email format, unique
- **name**: Required, 2-100 characters
- **phone**: Optional, valid phone format (10-11 digits)
- **birthday**: Optional, integer between 1950-2010
- **status**: Required, one of: active, inactive, pending

### Query Parameters
- **page**: Integer >= 1
- **limit**: Integer between 1-100
- **search**: String, max 100 characters
- **status**: One of: active, inactive, pending
- **sort**: One of: name, email, createdAt
- **order**: One of: asc, desc

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation failed",
  "message": "Dữ liệu không hợp lệ",
  "details": {
    "email": ["Email không hợp lệ"],
    "name": ["Tên phải có ít nhất 2 ký tự"]
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Token không hợp lệ hoặc đã hết hạn"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Forbidden",
  "message": "Bạn không có quyền thực hiện hành động này"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Not Found",
  "message": "Không tìm thấy học viên"
}
```

### 409 Conflict
```json
{
  "success": false,
  "error": "Conflict",
  "message": "Email đã tồn tại"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal Server Error",
  "message": "Có lỗi xảy ra trên máy chủ"
}
```

## Authentication & Authorization

### Headers Required
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Role Requirements
- Tất cả endpoints đều yêu cầu role `admin`
- Token phải hợp lệ và chưa hết hạn

## Business Logic

### 1. Thêm học viên
- Tạo tài khoản với role `student`
- Mặc định status là `active`
- Tự động tạo user_balance với số dư ban đầu = 0
- Gửi email chào mừng (optional)

### 2. Cập nhật học viên
- Không cho phép thay đổi email
- Cập nhật `updated_at` timestamp
- Log thay đổi cho audit trail

### 3. Xóa học viên
- Soft delete (không xóa thật khỏi database)
- Chuyển status thành `deleted`
- Ẩn khỏi danh sách học viên
- Giữ lại dữ liệu giao dịch để audit

### 4. Thay đổi trạng thái
- `active`: Học viên có thể đăng nhập và giao dịch
- `inactive`: Tạm dừng, không thể đăng nhập
- `pending`: Chờ duyệt, chưa thể đăng nhập

## Performance Considerations

### 1. Pagination
- Mặc định limit = 10, max = 100
- Sử dụng cursor-based pagination cho datasets lớn
- Cache kết quả tìm kiếm phổ biến

### 2. Search
- Index trên email và name
- Full-text search cho tìm kiếm nâng cao
- Debounce search requests (300ms)

### 3. Caching
- Cache danh sách học viên 5 phút
- Cache thống kê 15 phút
- Invalidate cache khi có thay đổi

## Security Considerations

### 1. Input Validation
- Sanitize tất cả input
- Validate email format và uniqueness
- Escape special characters

### 2. Rate Limiting
- 100 requests/minute per admin
- 10 requests/minute cho search

### 3. Audit Logging
- Log tất cả CRUD operations
- Ghi lại IP address và timestamp
- Lưu trữ logs ít nhất 1 năm

## Testing Requirements

### 1. Unit Tests
- Test validation rules
- Test business logic
- Test error handling

### 2. Integration Tests
- Test API endpoints
- Test database operations
- Test authentication/authorization

### 3. Performance Tests
- Test với 10,000+ học viên
- Test search performance
- Test pagination performance

## Deployment Notes

### 1. Environment Variables
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
EMAIL_SERVICE_URL=...
RATE_LIMIT_REDIS_URL=redis://...
```

### 2. Database Migrations
- Tạo bảng users với indexes
- Thêm constraints và triggers
- Setup audit logging tables

### 3. Monitoring
- Monitor API response times
- Monitor error rates
- Monitor database performance
- Setup alerts cho critical errors

## Changelog

### Version 1.0.0 (Initial)
- Thêm các API cơ bản cho quản lý học viên
- Hỗ trợ CRUD operations
- Hỗ trợ tìm kiếm và phân trang
- Hỗ trợ thống kê học viên

---

**Liên hệ:** Frontend Team - eduInvest Project  
**Ngày tạo:** 2024-01-20  
**Phiên bản:** 1.0.0
