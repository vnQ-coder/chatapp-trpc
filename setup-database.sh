#!/bin/bash

echo "🗄️  Setting up ChatApp Database"
echo "==============================="

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    echo ""
    echo "On macOS with Homebrew:"
    echo "  brew services start postgresql"
    echo ""
    echo "On Ubuntu/Debian:"
    echo "  sudo service postgresql start"
    echo ""
    echo "On Windows:"
    echo "  Start PostgreSQL service from Services"
    exit 1
fi

echo "✅ PostgreSQL is running"

# Create database
echo "📊 Creating database..."
createdb chatapp_db 2>/dev/null || echo "Database already exists"

# Set up environment
echo "🔧 Setting up environment..."
cd packages/api

# Generate Prisma client
echo "⚙️  Generating Prisma client..."
npx prisma generate

# Push schema to database
echo "📋 Pushing schema to database..."
npx prisma db push

# Seed database
echo "🌱 Seeding database with demo data..."
npx prisma db seed

echo ""
echo "✅ Database setup complete!"
echo ""
echo "🚀 You can now start the application with:"
echo "   npm run dev"
echo ""
echo "📱 The app will be available at:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend: http://localhost:3001"
