# Test Database Connection Script
Write-Host "Testing database connection..." -ForegroundColor Cyan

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

# Test connection
Write-Host "Testing PostgreSQL connection..." -ForegroundColor Yellow
try {
    $result = & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -c "SELECT version();" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Connection successful!" -ForegroundColor Green
        Write-Host "PostgreSQL version: $($result[0])" -ForegroundColor White
    } else {
        Write-Host "Connection failed!" -ForegroundColor Red
        Write-Host "Error: $result" -ForegroundColor Red
    }
} catch {
    Write-Host "Connection failed with exception!" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test database existence
Write-Host "Checking if database '$($env:DB_DATABASE)' exists..." -ForegroundColor Yellow
try {
    $checkQuery = "SELECT 1 FROM pg_database WHERE datname='$($env:DB_DATABASE)'"
    $dbExists = & psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USERNAME -d postgres -tAc $checkQuery 2>&1
    if ($dbExists -eq "1") {
        Write-Host "Database '$($env:DB_DATABASE)' exists" -ForegroundColor Green
    } else {
        Write-Host "Database '$($env:DB_DATABASE)' does not exist" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error checking database existence: $($_.Exception.Message)" -ForegroundColor Red
}
