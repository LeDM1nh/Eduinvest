@echo off
echo Building project before seeding...
call npm run build

echo Running detailed stock data seeding...
node seed-detailed-stock-data.js

echo Seeding completed!
pause
