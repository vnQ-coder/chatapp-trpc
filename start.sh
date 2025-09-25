#!/bin/bash

echo "🚀 Starting ChatApp"
echo "==================="

# Check if database is set up
if ! psql -d chatapp_db -c "SELECT 1;" >/dev/null 2>&1; then
    echo "❌ Database not set up. Please run:"
    echo "   ./setup-database.sh"
    exit 1
fi

echo "✅ Database is ready"

# Start the application
echo "🚀 Starting development servers..."
npm run dev
