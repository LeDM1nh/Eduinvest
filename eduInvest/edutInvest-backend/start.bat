@echo off

REM Start PostgreSQL with Docker Compose
echo Starting PostgreSQL...
docker-compose up -d postgres

REM Wait for PostgreSQL to be ready
echo Waiting for PostgreSQL to be ready...
timeout /t 10 /nobreak

REM Install dependencies
echo Installing dependencies...
npm install

REM Build the application
echo Building the application...
npm run build

REM Start the application
echo Starting the application...
npm run start:dev
