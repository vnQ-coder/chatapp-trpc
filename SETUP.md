# 🚀 ChatApp Setup Guide

## Prerequisites

1. **Node.js 18+** - [Download here](https://nodejs.org/)
2. **PostgreSQL** - [Download here](https://www.postgresql.org/download/) or use Docker

## Quick Setup

### 1. Install Dependencies
```bash
# Install all dependencies
npm run install:all
```

### 2. Set up PostgreSQL Database

**Option A: Using Docker (Recommended)**
```bash
# Start PostgreSQL with Docker
docker run --name chatapp-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=chatapp_db -p 5432:5432 -d postgres:15
```

**Option B: Local PostgreSQL**
```bash
# Create database
createdb chatapp_db
```

### 3. Configure Environment

Update `packages/api/.env` with your database credentials:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/chatapp_db"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=3001
NODE_ENV=development
```

### 4. Set up Database Schema
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

### 5. Start the Application
```bash
# Start both API and Web servers
npm run dev
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **WebSocket**: ws://localhost:3001

## Demo Accounts

- alice@example.com / password123
- bob@example.com / password123
- charlie@example.com / password123
- diana@example.com / password123

## Troubleshooting

### Database Connection Issues
1. Make sure PostgreSQL is running
2. Check the DATABASE_URL in `packages/api/.env`
3. Verify the database exists: `psql -l | grep chatapp_db`

### Port Already in Use
1. Kill processes using ports 3000 or 3001:
   ```bash
   lsof -ti:3000 | xargs kill -9
   lsof -ti:3001 | xargs kill -9
   ```

### Dependencies Issues
1. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules packages/*/node_modules apps/*/node_modules
   npm run install:all
   ```

## Development Commands

```bash
# Start development servers
npm run dev

# Start only API server
npm run dev:api

# Start only web server
npm run dev:web

# Build for production
npm run build

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed with demo data
npm run db:studio    # Open Prisma Studio
```

## Project Structure

```
chatapp-trpc/
├── apps/web/           # Next.js frontend
├── packages/api/       # tRPC backend
├── package.json        # Root package.json
└── README.md
```

## Features

✅ Real-time messaging with WebSockets
✅ User authentication with JWT
✅ Group and private chats
✅ Typing indicators
✅ Online/offline presence
✅ Responsive UI with TailwindCSS
✅ Type-safe API with tRPC
✅ Database persistence with Prisma

## Need Help?

If you encounter any issues:
1. Check the console logs for error messages
2. Verify all prerequisites are installed
3. Make sure PostgreSQL is running
4. Check the environment variables
