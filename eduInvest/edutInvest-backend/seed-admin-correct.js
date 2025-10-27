const { DataSource } = require('typeorm');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env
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

async function seedAdmin() {
  console.log('🔄 Seeding admin user...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '12345678@Abc',
    database: process.env.DB_DATABASE || 'eduinvest',
    entities: [],
    synchronize: false,
    logging: false
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    
    // Check if admin already exists
    const existingAdmin = await dataSource.query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@eduinvest.com']
    );
    
    if (existingAdmin.length > 0) {
      console.log('ℹ️ Admin user already exists');
    } else {
      // Create admin user using raw SQL with correct column names
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await dataSource.query(`
        INSERT INTO users (email, name, phone, password, role, status, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      `, [
        'admin@eduinvest.com',
        'Admin User',
        '0123456789',
        hashedPassword,
        'admin',
        'active'
      ]);
      
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email: admin@eduinvest.com');
      console.log('🔑 Password: admin123');
    }
    
    await dataSource.destroy();
    console.log('🎉 Admin seeding completed!');
    
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
}

seedAdmin();
