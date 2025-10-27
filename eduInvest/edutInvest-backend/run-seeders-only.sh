#!/bin/bash

# EduInvest Backend - Run Seeders Only Script
# This script runs all seeders without building the NestJS project

set -e  # Exit on any error

echo "🌱 Starting EduInvest Backend seeders..."

# Load environment variables from .env file if it exists
if [ -f ".env" ]; then
    echo "📄 Loading environment variables from .env file..."
    export $(cat .env | grep -v '^#' | xargs)
    echo "✅ Environment variables loaded"
    echo "🌐 PORT: ${PORT:-8100}"
    echo "🗄️ DB_HOST: ${DB_HOST:-localhost}"
    echo "🗄️ DB_DATABASE: ${DB_DATABASE:-eduinvest}"
else
    echo "⚠️ No .env file found, using default values"
    export PORT=${PORT:-8100}
fi

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

# Run all seeders in sequence
echo "🌱 Running seeders..."

echo "👑 Seeding admin user..."
node seed-admin.js

echo "📊 Seeding stocks..."
node seed-stocks.js

echo "📈 Seeding detailed stock data (GAS)..."
node seed-detailed-stock-data.js

echo "🏢 Seeding detailed VIC data..."
node seed-detailed-vic-data.js

echo "🏦 Seeding detailed VCB data..."
node seed-detailed-vcb-data.js

echo "👥 Seeding all students..."
node seed-all-students.js

echo "💰 Seeding transactions and learning records..."
node seed-transactions-and-learning.js

echo "✅ All seeders completed successfully!"
echo "🎉 Database has been seeded with all data!"
echo "📊 Admin: admin@eduinvest.com / admin123"
echo "👥 Students: student1@eduinvest.com / password123"
echo "🌐 Ready to start the server!"
