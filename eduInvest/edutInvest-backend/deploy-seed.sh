#!/bin/bash

# EduInvest Backend - Auto Seed Script for Ubuntu Server
# This script will automatically run all seeders when deploying to server

set -e  # Exit on any error

echo "🚀 Starting EduInvest Backend deployment with auto-seed..."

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

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Wait for database to be ready (adjust based on your database setup)
echo "⏳ Waiting for database to be ready..."
sleep 5

# Install dependencies (skip if node_modules exists or SKIP_INSTALL=1)
if [ -d "node_modules" ] || [ "${SKIP_INSTALL}" = "1" ]; then
    echo "✅ Skipping npm install (node_modules exists or SKIP_INSTALL=1)"
else
    echo "📦 Installing dependencies..."
    npm install
fi

# Build the project
echo "🔨 Building project..."
npm run build

# Check if build was successful
if [ ! -f "dist/main.js" ]; then
    echo "❌ Build failed! dist/main.js not found."
    echo "📋 Checking build output..."
    ls -la dist/ || echo "dist/ directory not found"
    exit 1
fi

echo "✅ Build successful! dist/main.js found."

# Check if database is accessible by starting server briefly
echo "🌐 Testing database connection..."
timeout 30s npm run start:prod &
SERVER_PID=$!

# Wait for server to start and test connection
sleep 10

# Stop the server
echo "🛑 Stopping test server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

# Run all seeders in sequence
echo "🌱 Running seeders..."

echo "👑 Seeding admin user..."
node dist/seed-admin.js

echo "📊 Seeding stocks..."
node dist/seed-stocks.js

echo "📈 Seeding detailed stock data (GAS)..."
node dist/seed-detailed-stock-data.js

echo "🏢 Seeding detailed VIC data..."
node dist/seed-detailed-vic-data.js

echo "🏦 Seeding detailed VCB data..."
node dist/seed-detailed-vcb-data.js

echo "👥 Seeding all students..."
node dist/seed-all-students.js

echo "💰 Seeding transactions and learning records..."
node dist/seed-transactions-and-learning.js

echo "✅ All seeders completed successfully!"

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p logs

# Start the server for production with PM2
echo "🚀 Starting production server with PM2..."
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

echo "✅ Deployment completed successfully!"
echo "📊 Check status with: pm2 status"
echo "📋 View logs with: pm2 logs eduinvest-backend"
echo "🌐 API available at: http://localhost:${PORT:-8100}"
