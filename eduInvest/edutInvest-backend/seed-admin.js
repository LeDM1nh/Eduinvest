const { DataSource } = require('typeorm');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env if not already loaded (no need for dotenv)
function loadEnvFromDotEnv() {
  const envPath = path.resolve(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  content
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .forEach(line => {
      const idx = line.indexOf('=');
      if (idx > -1) {
        const key = line.substring(0, idx).trim();
        const value = line.substring(idx + 1).trim().replace(/^"|"$/g, '');
        if (!process.env[key]) process.env[key] = value;
      }
    });
}

loadEnvFromDotEnv();

// Resolve entities from compiled dist
function resolveEntity(candidates) {
  for (const candidate of candidates) {
    const abs = path.resolve(__dirname, candidate);
    if (fs.existsSync(abs)) {
      return require(abs);
    }
  }
  return null;
}

function resolveUserEntity() {
  const candidates = [
    './dist/user/entities/user.entity.js',
    './dist/src/user/entities/user.entity.js'
  ];
  const mod = resolveEntity(candidates);
  if (mod) return mod.User;
  throw new Error('Cannot locate compiled User entity in dist/. Please build the project first.');
}

const User = resolveUserEntity();

function resolveUserPortfolioEntity() {
  const candidates = [
    './dist/stock/entities/user-portfolio.entity.js',
    './dist/src/stock/entities/user-portfolio.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.UserPortfolio : null;
}

function resolveTransactionEntity() {
  const candidates = [
    './dist/stock/entities/transaction.entity.js',
    './dist/src/stock/entities/transaction.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.Transaction : null;
}

function resolveUserBalanceEntity() {
  const candidates = [
    './dist/stock/entities/user-balance.entity.js',
    './dist/src/stock/entities/user-balance.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.UserBalance : null;
}

function resolveLearningRecordEntity() {
  const candidates = [
    './dist/stock/entities/learning-record.entity.js',
    './dist/src/stock/entities/learning-record.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.LearningRecord : null;
}

function resolveStockEntity() {
  const candidates = [
    './dist/stock/entities/stock.entity.js',
    './dist/src/stock/entities/stock.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.Stock : null;
}

function resolveStockPriceEntity() {
  const candidates = [
    './dist/stock/entities/stock-price.entity.js',
    './dist/src/stock/entities/stock-price.entity.js'
  ];
  const mod = resolveEntity(candidates);
  return mod ? mod.StockPrice : null;
}

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
  username: process.env.DB_USERNAME || 'ignitech_user',
  password: process.env.DB_PASSWORD || '12345678@Abc',
  database: process.env.DB_DATABASE || 'eduinvest',
  entities: [
    User,
    resolveUserPortfolioEntity(),
    resolveTransactionEntity(),
    resolveUserBalanceEntity(),
    resolveLearningRecordEntity(),
    resolveStockEntity(),
    resolveStockPriceEntity()
  ].filter(Boolean),
  synchronize: false,
  logging: true,
});

async function seedAdmin() {
  try {
    console.log('🔄 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');

    const userRepo = AppDataSource.getRepository(User);

    // Check if admin already exists
    const existingAdmin = await userRepo.findOne({ where: { email: 'admin@eduinvest.com' } });

    // If exists, ensure correct role/status; optionally reset password when RESET_ADMIN=1
    if (existingAdmin) {
      console.log('ℹ️ Admin user already exists, verifying role/status...');
      const updates = {
        name: existingAdmin.name || 'System Administrator',
        phone: existingAdmin.phone || '0900000000',
        role: 'admin',
        status: 'active',
      };
      // Optional password reset via env flag
      if (process.env.RESET_ADMIN === '1') {
        console.log('🔐 RESET_ADMIN=1 detected, resetting admin password');
        updates.password = await bcrypt.hash('admin123', 10);
      }
      await userRepo.update({ id: existingAdmin.id }, updates);
      console.log('✅ Admin user verified/updated successfully');
    } else {
      // Create admin user
      console.log('👑 Creating admin user...');
      const hashedPassword = await bcrypt.hash('admin123', 10);

      const adminUser = userRepo.create({
        email: 'admin@eduinvest.com',
        name: 'System Administrator',
        phone: '0900000000',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      });

      await userRepo.save(adminUser);
      console.log('✅ Admin user created successfully');
    }
    console.log('📧 Email: admin@eduinvest.com');
    console.log('🔑 Password: admin123');

  } catch (error) {
    console.error('❌ Error seeding admin:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

seedAdmin();
