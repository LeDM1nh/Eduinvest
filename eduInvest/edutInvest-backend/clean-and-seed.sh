#!/bin/bash

# EduInvest Backend - Clean and Seed Script
# This script cleans the database and runs all seeders

set -e  # Exit on any error

echo "🧹🌱 Starting clean and seed process..."

# Load environment variables from .env file if it exists
if [ -f ".env" ]; then
    echo "📄 Loading environment variables from .env file..."
    # Read .env file and export variables
    while IFS= read -r line || [ -n "$line" ]; do
        # Skip empty lines and comments
        if [[ -n "$line" && ! "$line" =~ ^[[:space:]]*# ]]; then
            # Extract key=value pairs
            if [[ "$line" =~ ^[[:space:]]*([^=]+)=(.*)$ ]]; then
                key="${BASH_REMATCH[1]// /}"
                value="${BASH_REMATCH[2]}"
                # Remove quotes if present
                value="${value%\"}"
                value="${value#\"}"
                value="${value%\'}"
                value="${value#\'}"
                export "$key=$value"
            fi
        fi
    done < .env
    echo "✅ Environment variables loaded from .env"
else
    echo "⚠️ No .env file found, using default values"
fi

# Set default values if not set
export DB_HOST=${DB_HOST:-localhost}
export DB_DATABASE=${DB_DATABASE:-eduinvest}
export DB_USERNAME=${DB_USERNAME:-postgres}
export DB_PASSWORD=${DB_PASSWORD:-12345678@Abc}
export DB_PORT=${DB_PORT:-5432}

echo "🌐 DB_HOST: $DB_HOST"
echo "🗄️ DB_DATABASE: $DB_DATABASE"
echo "👤 DB_USERNAME: $DB_USERNAME"
echo "🔌 DB_PORT: $DB_PORT"

# Step 1: Clean database
echo "🧹 Step 1: Cleaning database..."
chmod +x clean-database.sh
./clean-database.sh

# Step 2: Build project
echo "🔨 Step 2: Building project..."
npm run build

# Step 3: Setup database tables
echo "🗄️ Step 3: Setting up database tables..."
chmod +x setup-database.sh
./setup-database.sh

# Step 4: Run seeders
echo "🌱 Step 4: Running seeders..."
chmod +x run-seeders-only.sh
./run-seeders-only.sh

echo "🎉 Clean and seed completed successfully!"
echo "📊 Admin: admin@eduinvest.com / admin123"
echo "👥 Students: student1@eduinvest.com / password123"
echo "🌐 Ready to start the server!"
