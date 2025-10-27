const { DataSource } = require('typeorm');
const bcrypt = require('bcryptjs');
const { User } = require('./dist/src/user/entities/user.entity.js');
const { UserBalance } = require('./dist/src/stock/entities/user-balance.entity.js');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '12345678@Abc',
  database: process.env.DB_DATABASE || 'eduinvest',
  entities: [
    User, UserBalance
  ],
  synchronize: false,
  logging: false,
});

async function createStudent1() {
  try {
    console.log('🚀 Creating student1 user...');
    
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    const userRepo = AppDataSource.getRepository(User);
    const userBalanceRepo = AppDataSource.getRepository(UserBalance);

    // Check if student1 already exists
    let student1 = await userRepo.findOne({ where: { email: 'student1@eduinvest.com' } });
    
    if (!student1) {
      // Create student1 user
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      const newUser = userRepo.create({
        email: 'student1@eduinvest.com',
        password: hashedPassword,
        name: 'Student One',
        phone: '0900000001',
        role: 'student',
        isActive: true,
      });

      student1 = await userRepo.save(newUser);
      console.log(`✅ Student1 user created: ${student1.id}`);
    } else {
      console.log(`ℹ️ Student1 user already exists: ${student1.id}`);
    }

    // Check if balance exists
    let balance = await userBalanceRepo.findOne({ where: { userId: student1.id } });
    
    if (!balance) {
      // Create initial balance
      const initialCapital = 100000000; // 100M VND
      balance = userBalanceRepo.create({
        userId: student1.id,
        cashBalance: initialCapital,
        totalAssets: initialCapital,
        initialCapital: initialCapital,
        totalProfit: 0,
        profitPercent: 0,
      });

      await userBalanceRepo.save(balance);
      console.log(`✅ Student1 balance created: ${initialCapital.toLocaleString('vi-VN')} VND`);
    } else {
      console.log(`ℹ️ Student1 balance already exists: ${balance.cashBalance.toLocaleString('vi-VN')} VND`);
    }

    console.log('🎉 Student1 setup completed successfully!');

  } catch (error) {
    console.error('❌ Error creating student1:', error);
  } finally {
    await AppDataSource.destroy();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
createStudent1().catch(console.error);
