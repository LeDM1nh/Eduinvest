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

// Simple User entity for testing
const User = require('./dist/src/user/entities/user.entity.js').User;

async function testSimpleSeed() {
  console.log('🔄 Testing simple database connection...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '12345678@Abc',
    database: process.env.DB_DATABASE || 'eduinvest',
    entities: [User],
    synchronize: false,
    logging: false
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    
    // Test creating a simple user
    const userRepository = dataSource.getRepository(User);
    
    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({ where: { email: 'admin@eduinvest.com' } });
    if (existingAdmin) {
      console.log('ℹ️ Admin user already exists');
    } else {
      // Create admin user
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = userRepository.create({
        email: 'admin@eduinvest.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        isActive: true
      });
      
      await userRepository.save(adminUser);
      console.log('✅ Admin user created successfully!');
    }
    
    await dataSource.destroy();
    console.log('🎉 Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testSimpleSeed();
