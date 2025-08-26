@echo off
echo 🚀 Setting up environment configuration files...

REM Backend environment setup
echo 📁 Setting up backend environment...
if exist "backend\env-config.txt" (
    copy "backend\env-config.txt" "backend\.env" >nul
    echo ✅ Backend .env file created successfully
) else (
    echo ❌ Backend env-config.txt not found
)

REM Frontend environment setup
echo 📁 Setting up frontend environment...
if exist "frontend\env-config.txt" (
    copy "frontend\env-config.txt" "frontend\.env.local" >nul
    echo ✅ Frontend .env.local file created successfully
) else (
    echo ❌ Frontend env-config.txt not found
)

REM Root environment setup
echo 📁 Setting up root environment...
(
echo # Shared Configuration
echo NODE_ENV=development
echo.
echo # Database
echo MONGODB_URI=mongodb://localhost:27017/automated-test-system
echo.
echo # Ports
echo FRONTEND_PORT=3000
echo BACKEND_PORT=3001
echo JAVA_RUNNER_PORT=8080
) > .env
echo ✅ Root .env file created successfully

echo.
echo 🎉 Environment setup complete!
echo.
echo 📋 Files created:
echo    - backend\.env
echo    - frontend\.env.local
echo    - .env ^(root^)
echo.
echo ⚠️  Remember to:
echo    - Never commit .env files to version control
echo    - Change JWT_SECRET in production
echo    - Adjust MongoDB URI if needed
echo.
echo 🚀 You can now run: npm run install:all
pause
