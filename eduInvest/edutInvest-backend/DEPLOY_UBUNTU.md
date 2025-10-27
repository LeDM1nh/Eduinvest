# 🚀 Hướng dẫn Deploy EduInvest Backend lên Ubuntu Server

## 📋 Yêu cầu hệ thống

### 1. Cài đặt Node.js (v18+)
```bash
# Cập nhật package list
sudo apt update

# Cài đặt Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Kiểm tra phiên bản
node --version
npm --version
```

### 2. Cài đặt PostgreSQL
```bash
# Cài đặt PostgreSQL
sudo apt install postgresql postgresql-contrib

# Khởi động PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Tạo database và user
sudo -u postgres psql
CREATE DATABASE eduinvest;
CREATE USER eduinvest_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE eduinvest TO eduinvest_user;
\q
```

### 3. Cài đặt PM2 (Process Manager)
```bash
# Cài đặt PM2 globally
sudo npm install -g pm2

# Cấu hình PM2 startup
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u $USER --hp $HOME
```

## 🔧 Cấu hình Environment

### 1. Tạo file .env
```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=eduinvest_user
DB_PASSWORD=your_password
DB_DATABASE=eduinvest

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Server
PORT=8000
NODE_ENV=production
```

### 2. Cấu hình Firewall
```bash
# Mở port 8000
sudo ufw allow 8000
sudo ufw allow 22
sudo ufw enable
```

## 🚀 Deploy Process

### 1. Clone repository
```bash
git clone https://github.com/ignitechvn/eduinvesthub.git
cd eduinvesthub
```

### 2. Chạy auto-seed script
```bash
# Cấp quyền thực thi
chmod +x deploy-seed.sh

# Chạy deploy script (sẽ tự động seed data)
./deploy-seed.sh
```

### 3. Sử dụng PM2 để quản lý process
```bash
# Tạo ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'eduinvest-backend',
    script: 'dist/main.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 8000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF

# Tạo thư mục logs
mkdir -p logs

# Start với PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save
```

## 🔍 Monitoring & Maintenance

### 1. Kiểm tra trạng thái
```bash
# Xem trạng thái PM2
pm2 status

# Xem logs
pm2 logs eduinvest-backend

# Restart ứng dụng
pm2 restart eduinvest-backend
```

### 2. Cập nhật code
```bash
# Pull code mới
git pull origin main

# Rebuild và restart
npm run build
pm2 restart eduinvest-backend
```

### 3. Backup database
```bash
# Backup database
pg_dump -h localhost -U eduinvest_user eduinvest > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore database
psql -h localhost -U eduinvest_user eduinvest < backup_file.sql
```

## 🌐 Nginx Configuration (Optional)

### 1. Cài đặt Nginx
```bash
sudo apt install nginx
```

### 2. Cấu hình Nginx
```bash
sudo nano /etc/nginx/sites-available/eduinvest
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Enable site
```bash
sudo ln -s /etc/nginx/sites-available/eduinvest /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## ✅ Kiểm tra Deploy

### 1. Test API endpoints
```bash
# Health check
curl http://localhost:8000/api/health

# Test login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student1@eduinvest.com","password":"password123"}'
```

### 2. Kiểm tra database
```bash
# Kiểm tra tables đã được tạo
sudo -u postgres psql -d eduinvest -c "\dt"

# Kiểm tra data đã được seed
sudo -u postgres psql -d eduinvest -c "SELECT COUNT(*) FROM users;"
sudo -u postgres psql -d eduinvest -c "SELECT COUNT(*) FROM stocks;"
```

## 🎉 Hoàn thành!

Sau khi chạy `./deploy-seed.sh`, server sẽ:
- ✅ Tự động cài đặt dependencies
- ✅ Build project
- ✅ Khởi tạo database tables
- ✅ Chạy tất cả seeders để tạo dữ liệu mẫu
- ✅ Khởi động production server

**API sẽ sẵn sàng tại: http://your-server-ip:8000**
