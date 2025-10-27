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

async function testDatabaseConnection() {
  console.log('🔄 Testing database connection...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '12345678@Abc',
    database: process.env.DB_DATABASE || 'eduinvest',
    entities: [], // No entities for now
    synchronize: false,
    logging: false
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    
    // Test a simple query
    const result = await dataSource.query('SELECT version()');
    console.log('📊 PostgreSQL version:', result[0].version);
    
    // Check if tables exist
    const tables = await dataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('📋 Tables in database:');
    if (tables.length === 0) {
      console.log('  - No tables found (database is empty)');
    } else {
      tables.forEach(table => {
        console.log(`  - ${table.table_name}`);
      });
    }
    
    await dataSource.destroy();
    console.log('🎉 Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testDatabaseConnection();
