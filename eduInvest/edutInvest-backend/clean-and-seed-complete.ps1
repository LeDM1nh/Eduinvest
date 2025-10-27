# EduInvest Backend - Complete Clean and Seed Script (PowerShell)
# This script cleans the database and runs all seeders

Write-Host "Starting complete clean and seed process..." -ForegroundColor Cyan

# Load environment variables from .env file
if (Test-Path ".env") {
    Write-Host "Loading environment variables from .env file..." -ForegroundColor Yellow
    
    $envContent = Get-Content ".env"
    foreach ($line in $envContent) {
        if ($line -and !$line.StartsWith("#")) {
            if ($line -match "^([^=]+)=(.*)$") {
                $key = $matches[1].Trim()
                $value = $matches[2].Trim()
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

# Set default values
$env:DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$env:DB_DATABASE = if ($env:DB_DATABASE) { $env:DB_DATABASE } else { "eduinvest" }
$env:DB_USERNAME = if ($env:DB_USERNAME) { $env:DB_USERNAME } else { "postgres" }
$env:DB_PASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "12345678@Abc" }
$env:DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }

Write-Host "DB_HOST: $($env:DB_HOST)" -ForegroundColor White
Write-Host "DB_DATABASE: $($env:DB_DATABASE)" -ForegroundColor White
Write-Host "DB_USERNAME: $($env:DB_USERNAME)" -ForegroundColor White
Write-Host "DB_PORT: $($env:DB_PORT)" -ForegroundColor White

# Set PGPASSWORD
$env:PGPASSWORD = $env:DB_PASSWORD

# Step 1: Clean database
Write-Host "Step 1: Cleaning database..." -ForegroundColor Yellow
& powershell -ExecutionPolicy Bypass -File clean-database-force.ps1

if ($LASTEXITCODE -ne 0) {
    Write-Host "Database clean failed!" -ForegroundColor Red
    exit 1
}

# Step 2: Build project
Write-Host "Step 2: Building project..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

# Step 3: Seed admin user
Write-Host "Step 3: Seeding admin user..." -ForegroundColor Yellow
node seed-admin-correct.js

if ($LASTEXITCODE -ne 0) {
    Write-Host "Admin seeding failed!" -ForegroundColor Red
    exit 1
}

# Step 4: Seed stocks
Write-Host "Step 4: Seeding stocks..." -ForegroundColor Yellow
node seed-stocks.js

if ($LASTEXITCODE -ne 0) {
    Write-Host "Stock seeding failed!" -ForegroundColor Red
    exit 1
}

# Step 5: Seed students
Write-Host "Step 5: Seeding students..." -ForegroundColor Yellow
node seed-all-students.js

if ($LASTEXITCODE -ne 0) {
    Write-Host "Student seeding failed!" -ForegroundColor Red
    exit 1
}

Write-Host "All seeding completed successfully!" -ForegroundColor Green
Write-Host "Admin: admin@eduinvest.com / admin123" -ForegroundColor Cyan
Write-Host "Students: student1@eduinvest.com to student10@eduinvest.com / password123" -ForegroundColor Cyan
Write-Host "Ready to start the application!" -ForegroundColor Green
