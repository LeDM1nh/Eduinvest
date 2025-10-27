# EduInvest Backend - Database Clean Script (PowerShell)
# This script cleans the database before running seeders

param(
    [switch]$Force = $false
)

Write-Host "Starting database clean process..." -ForegroundColor Cyan

# Load environment variables from .env file if it exists
if (Test-Path ".env") {
    Write-Host "Loading environment variables from .env file..." -ForegroundColor Yellow
    
    # Read .env file
    $envContent = Get-Content ".env"
    foreach ($line in $envContent) {
        if ($line -and !$line.StartsWith("#")) {
            if ($line -match "^([^=]+)=(.*)$") {
                $key = $matches[1].Trim()
                $value = $matches[2].Trim()
                # Remove quotes if present
                $value = $value -replace '^"(.*)"$', '$1'
                $value = $value -replace "^'(.*)'$", '$1'
                [Environment]::SetEnvironmentVariable($key, $value, "Process")
            }
        }
    }
    Write-Host "Environment variables loaded from .env" -ForegroundColor Green
} else {
    Write-Host "No .env file found, using default values" -ForegroundColor Yellow
}

# Set default values if not set
$env:DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$env:DB_DATABASE = if ($env:DB_DATABASE) { $env:DB_DATABASE } else { "eduinvest" }
$env:DB_USERNAME = if ($env:DB_USERNAME) { $env:DB_USERNAME } else { "postgres" }
$env:DB_PASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "12345678@Abc" }
$env:DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }

Write-Host "DB_HOST: $($env:DB_HOST)" -ForegroundColor White
Write-Host "DB_DATABASE: $($env:DB_DATABASE)" -ForegroundColor White
Write-Host "DB_USERNAME: $($env:DB_USERNAME)" -ForegroundColor White
Write-Host "DB_PORT: $($env:DB_PORT)" -ForegroundColor White

# Set PGPASSWORD for psql commands
$env:PGPASSWORD = $env:DB_PASSWORD

# Check if psql is available
try {
    $psqlVersion = & psql --version 2>$null
    Write-Host "PostgreSQL client found: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "PostgreSQL client not found. Please install PostgreSQL or add it to PATH." -ForegroundColor Red
    exit 1
}

# Check if database exists
Write-Host "Checking if database exists..." -ForegroundColor Yellow
$checkDbQuery = "SELECT 1 FROM pg_database WHERE datname='$($env:DB_DATABASE)'"
$dbExists = & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -tAc $checkDbQuery 2>$null

if ($dbExists -eq "1") {
    Write-Host "Database '$($env:DB_DATABASE)' exists" -ForegroundColor Green
    
    # Ask for confirmation unless -Force is used
    if (-not $Force) {
        Write-Host "WARNING: This will DELETE ALL DATA in database '$($env:DB_DATABASE)'" -ForegroundColor Red
        $confirmation = Read-Host "Are you sure you want to continue? (y/N)"
        if ($confirmation -ne "y" -and $confirmation -ne "Y") {
            Write-Host "Operation cancelled" -ForegroundColor Yellow
            exit 1
        }
    }
    
    # Drop and recreate database
    Write-Host "Dropping database '$($env:DB_DATABASE)'..." -ForegroundColor Yellow
    & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "DROP DATABASE IF EXISTS $($env:DB_DATABASE);"
    
    Write-Host "Creating fresh database '$($env:DB_DATABASE)'..." -ForegroundColor Yellow
    & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "CREATE DATABASE $($env:DB_DATABASE);"
    & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $($env:DB_DATABASE) TO $($env:DB_USERNAME);"
    
    Write-Host "Database cleaned and recreated successfully!" -ForegroundColor Green
} else {
    Write-Host "Database '$($env:DB_DATABASE)' does not exist, creating new one..." -ForegroundColor Yellow
    & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "CREATE DATABASE $($env:DB_DATABASE);"
    & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $($env:DB_DATABASE) TO $($env:DB_USERNAME);"
    Write-Host "New database created successfully!" -ForegroundColor Green
}

Write-Host "Database clean completed!" -ForegroundColor Green
Write-Host "Ready to run seeders!" -ForegroundColor Cyan
Write-Host "Next step: Run ./deploy-simple.sh or ./run-seeders-only.sh" -ForegroundColor White
