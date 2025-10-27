#!/bin/bash

# EduInvest Backend - Database Clean Script
# This script cleans the database before running seeders

set -e  # Exit on any error

echo "🧹 Starting database clean process..."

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

echo "🗄️ Database: $DB_DATABASE"
echo "🌐 Host: $DB_HOST"
echo "👤 User: $DB_USERNAME"

# Set PGPASSWORD for psql commands
export PGPASSWORD=$DB_PASSWORD

# Check if database exists
echo "🔍 Checking if database exists..."
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_DATABASE'" | grep -q 1; then
    echo "✅ Database '$DB_DATABASE' exists"
    
    # Ask for confirmation
    echo "⚠️ WARNING: This will DELETE ALL DATA in database '$DB_DATABASE'"
    read -p "Are you sure you want to continue? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Operation cancelled"
        exit 1
    fi
    
    # Drop and recreate database
    echo "🗑️ Dropping database '$DB_DATABASE'..."
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -c "DROP DATABASE IF EXISTS $DB_DATABASE;"
    
    echo "🆕 Creating fresh database '$DB_DATABASE'..."
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -c "CREATE DATABASE $DB_DATABASE;"
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_DATABASE TO $DB_USERNAME;"
    
    echo "✅ Database cleaned and recreated successfully!"
else
    echo "ℹ️ Database '$DB_DATABASE' does not exist, creating new one..."
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -c "CREATE DATABASE $DB_DATABASE;"
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USERNAME -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_DATABASE TO $DB_USERNAME;"
    echo "✅ New database created successfully!"
fi

echo "🎉 Database clean completed!"
echo "🌱 Ready to run seeders!"
echo "📋 Next step: Run ./deploy-simple.sh or ./run-seeders-only.sh"
