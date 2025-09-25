#!/bin/bash

echo "🚀 Quick Start - ChatApp Setup"
echo "==============================="

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    echo "   On macOS: brew services start postgresql"
    echo "   Or start your PostgreSQL service manually"
    exit 1
fi

echo "✅ PostgreSQL is running"

# Create database if it doesn't exist
echo "🗄️  Setting up database..."
createdb chatapp_db 2>/dev/null || echo "Database already exists or created"

# Generate Prisma client
echo "🔧 Generating Prisma client..."
cd packages/api && npx prisma generate

# Push schema to database
echo "📊 Pushing schema to database..."
npx prisma db push

# Seed database
echo "🌱 Seeding database with demo data..."
npx prisma db seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 To start the application:"
echo "   npm run dev"
echo ""
echo "📱 The app will be available at:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend: http://localhost:3001"
echo ""
echo "👤 Demo accounts:"
echo "   - alice@example.com / password123"
echo "   - bob@example.com / password123"
echo "   - charlie@example.com / password123"
echo "   - diana@example.com / password123"
