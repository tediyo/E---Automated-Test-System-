#!/bin/bash

echo "🚀 Setting up environment configuration files..."

# Backend environment setup
echo "📁 Setting up backend environment..."
if [ -f "backend/env-config.txt" ]; then
    cp backend/env-config.txt backend/.env
    echo "✅ Backend .env file created successfully"
else
    echo "❌ Backend env-config.txt not found"
fi

# Frontend environment setup
echo "📁 Setting up frontend environment..."
if [ -f "frontend/env-config.txt" ]; then
    cp frontend/env-config.txt frontend/.env.local
    echo "✅ Frontend .env.local file created successfully"
else
    echo "❌ Frontend env-config.txt not found"
fi

# Root environment setup (optional)
echo "📁 Setting up root environment..."
cat > .env << EOL
# Shared Configuration
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/automated-test-system

# Ports
FRONTEND_PORT=3000
BACKEND_PORT=3001
JAVA_RUNNER_PORT=8080
EOL
echo "✅ Root .env file created successfully"

echo ""
echo "🎉 Environment setup complete!"
echo ""
echo "📋 Files created:"
echo "   - backend/.env"
echo "   - frontend/.env.local"
echo "   - .env (root)"
echo ""
echo "⚠️  Remember to:"
echo "   - Never commit .env files to version control"
echo "   - Change JWT_SECRET in production"
echo "   - Adjust MongoDB URI if needed"
echo ""
echo "🚀 You can now run: npm run install:all"
