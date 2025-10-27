const { DataSource } = require('typeorm');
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

async function checkUsersTable() {
  console.log('🔄 Checking users table structure...');
  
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
    
    // Get table structure
    const columns = await dataSource.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Users table columns:');
    columns.forEach(col => {
      console.log(`  - ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });
    
    // Check if there are any users
    const userCount = await dataSource.query('SELECT COUNT(*) as count FROM users');
    console.log(`👥 Total users: ${userCount[0].count}`);
    
    await dataSource.destroy();
    console.log('🎉 Table check completed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkUsersTable();
