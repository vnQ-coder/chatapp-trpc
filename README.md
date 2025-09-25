# ChatApp - Real-time Chat Application

A full-stack real-time chat application built with Next.js, tRPC, Prisma, PostgreSQL, and WebSockets.

## 🚀 Features

- **Real-time messaging** with WebSocket integration
- **Authentication** with JWT tokens
- **Group and private chats**
- **Typing indicators** and presence system
- **Responsive UI** with TailwindCSS
- **Type-safe API** with tRPC
- **Database persistence** with Prisma and PostgreSQL

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, TailwindCSS
- **Backend**: tRPC, Express, Node.js
- **Database**: PostgreSQL with Prisma ORM
- **Real-time**: WebSockets
- **State Management**: Zustand
- **Build Tool**: Turbo (monorepo)

## 📁 Project Structure

```
chatapp-trpc/
├── apps/
│   └── web/                 # Next.js frontend
├── packages/
│   └── api/                 # tRPC backend
├── package.json             # Root package.json
└── turbo.json              # Turbo configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm

### Quick Setup

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Set up the database**
   ```bash
   ./setup-database.sh
   ```

3. **Start the application**
   ```bash
   ./start.sh
   ```

### Manual Setup

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables**
   
   Copy the example environment files:
   ```bash
   cp packages/api/env.example packages/api/.env
   cp apps/web/env.local.example apps/web/.env.local
   ```

   Update the database URL in `packages/api/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/chatapp_db"
   JWT_SECRET="your-super-secret-jwt-key-here"
   PORT=3001
   NODE_ENV=development
   ```

3. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed with demo data
   npm run db:seed
   ```

4. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start:
- API server on http://localhost:3001
- Web app on http://localhost:3000

## 🎯 Demo Accounts

The seed script creates demo accounts you can use:

- **alice@example.com** / password123
- **bob@example.com** / password123  
- **charlie@example.com** / password123
- **diana@example.com** / password123

## 📚 API Documentation

The tRPC API is fully type-safe and includes the following routers:

- **auth**: User registration, login, logout
- **chat**: Chat room management
- **message**: Message sending and retrieval
- **presence**: Online status and typing indicators

## 🔧 Development

### Available Scripts

- `npm run dev` - Start all development servers
- `npm run build` - Build all packages
- `npm run lint` - Lint all packages
- `npm run type-check` - Type check all packages
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database with demo data
- `npm run db:studio` - Open Prisma Studio

### Database Management

```bash
# Generate Prisma client after schema changes
npm run db:generate

# Push schema changes to database
npm run db:push

# Reset database and reseed
npm run db:push -- --force-reset
npm run db:seed
```

## 🏗 Architecture

### Frontend (apps/web)
- **Next.js 14** with App Router
- **tRPC** for type-safe API calls
- **Zustand** for state management
- **TailwindCSS** for styling
- **WebSocket** integration for real-time features

### Backend (packages/api)
- **tRPC** for type-safe API
- **Express** server
- **Prisma** ORM with PostgreSQL
- **JWT** authentication
- **WebSocket** server for real-time features

### Real-time Features
- Message broadcasting
- Typing indicators
- User presence (online/offline)
- Live message updates

## 🚀 Deployment

### Environment Variables

**API (.env)**
```env
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
PORT=3001
NODE_ENV=production
```

**Web (.env.local)**
```env
NEXT_PUBLIC_API_URL="https://your-api-domain.com/trpc"
NEXT_PUBLIC_WS_URL="wss://your-api-domain.com"
```

### Build for Production

```bash
npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [tRPC](https://trpc.io/) for end-to-end type safety
- [Prisma](https://prisma.io/) for database management
- [Next.js](https://nextjs.org/) for the React framework
- [TailwindCSS](https://tailwindcss.com/) for styling
