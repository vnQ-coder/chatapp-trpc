#!/bin/bash

echo "🚀 Setting up ChatApp - Real-time Chat Application"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo "🔧 Setting up environment variables..."
# Copy environment files
cp packages/api/env.example packages/api/.env
cp apps/web/env.local.example apps/web/.env.local

echo "📝 Please update the following files with your database credentials:"
echo "   - packages/api/.env (DATABASE_URL)"
echo "   - apps/web/.env.local (if needed)"

echo ""
echo "🗄️  Setting up database..."
echo "Please make sure PostgreSQL is running and create a database named 'chatapp_db'"
echo "Then run the following commands:"
echo ""
echo "  npm run db:generate"
echo "  npm run db:push"
echo "  npm run db:seed"
echo ""
echo "🚀 Starting development servers..."
echo "Run: npm run dev"
echo ""
echo "✅ Setup complete! The app will be available at:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:3001"
echo "   - WebSocket: ws://localhost:3001"
echo ""
echo "📋 Demo accounts:"
echo "   - alice@example.com / password123"
echo "   - bob@example.com / password123"
echo "   - charlie@example.com / password123"
echo "   - diana@example.com / password123"
