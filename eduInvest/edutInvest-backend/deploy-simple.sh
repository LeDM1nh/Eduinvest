#!/bin/bash

# EduInvest Backend - Simple Deploy Script
# This script runs seeders first, then builds and starts the server

set -e  # Exit on any error

echo "🚀 Starting EduInvest Backend simple deployment..."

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

# Install dependencies (skip if node_modules exists or SKIP_INSTALL=1)
if [ -d "node_modules" ] || [ "${SKIP_INSTALL}" = "1" ]; then
    echo "✅ Skipping npm install (node_modules exists or SKIP_INSTALL=1)"
else
    echo "📦 Installing dependencies..."
    npm install
fi

# Step 0: Clean database (optional)
if [ "${CLEAN_DATABASE}" = "1" ]; then
    echo "🧹 Step 0: Cleaning database..."
    chmod +x clean-database.sh
    ./clean-database.sh
else
    echo "ℹ️ Skipping database clean (set CLEAN_DATABASE=1 to enable)"
fi

# Step 1: Setup database tables
echo "🗄️ Step 1: Setting up database tables..."
chmod +x setup-database.sh
./setup-database.sh

# Step 2: Run seeders
echo "🌱 Step 2: Running seeders..."
chmod +x run-seeders-only.sh
./run-seeders-only.sh

# Step 3: Build and start server
echo "🔨 Step 3: Building and starting server..."
chmod +x build-and-start.sh
./build-and-start.sh

echo "🎉 Deployment completed successfully!"
echo "📊 Admin: admin@eduinvest.com / admin123"
echo "👥 Students: student1@eduinvest.com / password123"
echo "🌐 API available at: http://localhost:${PORT:-8100}"
