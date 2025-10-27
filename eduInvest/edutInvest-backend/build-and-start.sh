#!/bin/bash

# EduInvest Backend - Build and Start Script
# This script builds the project and starts the server

set -e  # Exit on any error

echo "🔨 Building EduInvest Backend..."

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

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

# Try different build methods
echo "🔨 Attempting to build project..."

# Method 1: Try npm run build
if npm run build 2>/dev/null; then
    echo "✅ Build successful with npm run build"
elif npx nest build 2>/dev/null; then
    echo "✅ Build successful with npx nest build"
elif npx tsc 2>/dev/null; then
    echo "✅ Build successful with npx tsc"
else
    echo "❌ All build methods failed"
    echo "📋 Trying to install Nest CLI globally..."
    
    # Install Nest CLI globally
    npm install -g @nestjs/cli
    
    # Try build again
    if nest build; then
        echo "✅ Build successful with global nest CLI"
    else
        echo "❌ Build failed even with global Nest CLI"
        echo "📋 Manual build required"
        exit 1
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

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p logs

# Start the server for production with PM2
echo "🚀 Starting production server with PM2..."
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

echo "✅ Server started successfully!"
echo "📊 Check status with: pm2 status"
echo "📋 View logs with: pm2 logs eduinvest-backend"
echo "🌐 API available at: http://localhost:${PORT:-8100}"
