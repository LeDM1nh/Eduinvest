#!/bin/bash

echo "🔍 Debug Build Script for EduInvest Backend"
echo "============================================="

# Check current directory
echo "📁 Current directory:"
pwd
ls -la

# Check Node.js and npm versions
echo "📦 Node.js and npm versions:"
node --version
npm --version

# Check package.json
echo "📋 Package.json scripts:"
cat package.json | grep -A 10 '"scripts"'

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if dist directory exists before build
echo "📁 Checking dist directory before build:"
ls -la dist/ 2>/dev/null || echo "dist/ directory does not exist"

# Build the project
echo "🔨 Building project..."
npm run build

# Check build output
echo "📁 Checking dist directory after build:"
ls -la dist/

# Check if main.js exists
if [ -f "dist/main.js" ]; then
    echo "✅ dist/main.js found!"
    echo "📊 File size:"
    ls -lh dist/main.js
    echo "📋 First 10 lines of main.js:"
    head -10 dist/main.js
else
    echo "❌ dist/main.js not found!"
    echo "📁 Contents of dist/:"
    find dist/ -type f 2>/dev/null || echo "No files in dist/"
fi

# Check TypeScript compilation
echo "🔍 TypeScript compilation check:"
npx tsc --noEmit

echo "✅ Debug completed!"
