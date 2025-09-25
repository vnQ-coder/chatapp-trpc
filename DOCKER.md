# Docker Setup for ChatApp tRPC

This document explains how to run the ChatApp using Docker and Docker Compose.

## Prerequisites

- Docker
- Docker Compose

## Quick Start

### Development Mode

```bash
# Start all services in development mode
docker-compose -f docker-compose.dev.yml up

# Or run in background
docker-compose -f docker-compose.dev.yml up -d
```

### Production Mode

```bash
# Start all services in production mode
docker-compose up

# Or run in background
docker-compose up -d
```

## Services

### PostgreSQL Database
- **Port**: 5432
- **Database**: chatapp_db
- **Username**: postgres
- **Password**: password

### Backend API
- **Port**: 3001
- **Health Check**: http://localhost:3001/health
- **tRPC Endpoint**: http://localhost:3001/trpc

### Frontend Web App
- **Port**: 3000
- **URL**: http://localhost:3000

## Individual Service Commands

### Build and Run API Only

```bash
cd packages/api
docker build -t chatapp-api .
docker run -p 3001:3001 chatapp-api
```

### Build and Run Web App Only

```bash
cd apps/web
docker build -t chatapp-web .
docker run -p 3000:3000 chatapp-web
```

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:password@postgres:5432/chatapp_db
JWT_SECRET=your-super-secret-jwt-key-here
PORT=3001
NODE_ENV=production
CLIENT_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/trpc
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Database Management

### Run Prisma Commands

```bash
# Generate Prisma client
docker-compose exec api npx prisma generate

# Push schema to database
docker-compose exec api npx prisma db push

# Seed the database
docker-compose exec api npx prisma db seed

# Open Prisma Studio
docker-compose exec api npx prisma studio
```

### Access Database Directly

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d chatapp_db
```

## Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs api
docker-compose logs web
docker-compose logs postgres

# Follow logs in real-time
docker-compose logs -f api
```

## Cleanup

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Remove all containers and images
docker-compose down --rmi all
```

## Troubleshooting

### Port Already in Use
If you get port conflicts, you can change the ports in `docker-compose.yml`:

```yaml
ports:
  - "3001:3001"  # Change first number to available port
```

### Database Connection Issues
Make sure PostgreSQL is healthy before starting the API:

```bash
docker-compose up postgres
# Wait for "database system is ready to accept connections"
docker-compose up api
```

### Permission Issues
On Linux/macOS, you might need to fix file permissions:

```bash
sudo chown -R $USER:$USER .
```
