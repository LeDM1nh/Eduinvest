@echo off
echo 🚀 Starting EduInvest Backend deployment with auto-seed...

REM Wait for database to be ready
echo ⏳ Waiting for database to be ready...
timeout /t 10 /nobreak > nul

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Build the project
echo 🔨 Building project...
npm run build

REM Start the server in background to initialize database
echo 🌐 Starting server to initialize database...
start /b npm run start:prod

REM Wait for server to start
echo ⏳ Waiting for server to start...
timeout /t 15 /nobreak > nul

REM Stop the server (find and kill Node.js process)
echo 🛑 Stopping server...
taskkill /f /im node.exe > nul 2>&1

REM Run all seeders in sequence
echo 🌱 Running seeders...

echo 📊 Seeding stocks...
node seed-stocks.js

echo 📈 Seeding detailed stock data (GAS)...
node seed-detailed-stock-data.js

echo 🏢 Seeding detailed VIC data...
node seed-detailed-vic-data.js

echo 🏦 Seeding detailed VCB data...
node seed-detailed-vcb-data.js

echo 👥 Seeding all students...
node seed-all-students.js

echo 💰 Seeding transactions and learning records...
node seed-transactions-and-learning.js

echo ✅ All seeders completed successfully!

REM Start the server for production
echo 🚀 Starting production server...
npm run start:prod
