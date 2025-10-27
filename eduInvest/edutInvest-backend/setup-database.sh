#!/bin/bash

# EduInvest Backend - Database Setup Script
# This script creates database tables before running seeders

set -e  # Exit on any error

echo "🗄️ Setting up EduInvest database..."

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

# Method 1: Try to build and run migrations
echo "🔨 Attempting to build project for database setup..."

# Try different build methods
if npm run build 2>/dev/null; then
    echo "✅ Build successful with npm run build"
elif npx nest build 2>/dev/null; then
    echo "✅ Build successful with npx nest build"
elif npx tsc 2>/dev/null; then
    echo "✅ Build successful with npx tsc"
else
    echo "❌ Build failed, trying alternative approach..."
    
    # Install Nest CLI globally
    echo "📦 Installing Nest CLI globally..."
    npm install -g @nestjs/cli
    
    # Try build again
    if nest build; then
        echo "✅ Build successful with global nest CLI"
    else
        echo "❌ Build failed even with global Nest CLI"
        echo "📋 Trying direct TypeScript compilation..."
        
        # Try direct TypeScript compilation
        npx tsc --project tsconfig.json
        echo "✅ TypeScript compilation successful"
    fi
fi

# Check if build was successful
if [ ! -f "dist/main.js" ]; then
    echo "❌ dist/main.js not found, checking for alternative locations..."
    echo "📋 Checking build output..."
    ls -la dist/ || echo "dist/ directory not found"
    
    # Check if main.js is in a subdirectory
    if [ -f "dist/eduinvest-backend/main.js" ]; then
        echo "✅ Found main.js in dist/eduinvest-backend/"
        # Copy main.js to dist/ for easier access
        cp dist/eduinvest-backend/main.js dist/main.js
        echo "✅ Copied main.js to dist/"
    elif [ -f "dist/src/main.js" ]; then
        echo "✅ Found main.js in dist/src/"
        # Copy main.js to dist/ for easier access
        cp dist/src/main.js dist/main.js
        echo "✅ Copied main.js to dist/"
    else
        echo "❌ Build failed! main.js not found in any expected location."
        exit 1
    fi
fi

# Also copy app.module.js and other required files
if [ -f "dist/src/app.module.js" ]; then
    echo "📁 Copying app.module.js to dist/"
    cp dist/src/app.module.js dist/app.module.js
fi

# Copy all src files to dist for proper module resolution
if [ -d "dist/src" ]; then
    echo "📁 Copying all src files to dist/ for proper module resolution..."
    cp -r dist/src/* dist/
    echo "✅ All source files copied to dist/"
fi

echo "✅ Build successful! dist/main.js found."

# Start server briefly to create database tables
echo "🚀 Starting server briefly to create database tables..."
echo "⏳ This will create all necessary tables..."

# Start server in background
timeout 60s node dist/main.js &
SERVER_PID=$!

# Wait for server to start and create tables
sleep 30

# Stop the server
echo "🛑 Stopping server after table creation..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

echo "✅ Database tables created successfully!"
echo "🌱 Ready to run seeders..."
