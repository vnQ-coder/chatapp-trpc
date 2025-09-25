import express from 'express';
import cors from 'cors';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { createServer } from 'http';
import { router } from './lib/trpc';
import { authRouter } from './routers/auth';
import { chatRouter } from './routers/chat';
import { messageRouter } from './routers/message';
import { presenceRouter } from './routers/presence';
import { createContext } from './lib/trpc';
import SocketManager from './socket';

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());

// Create tRPC router
const appRouter = router({
  auth: authRouter,
  chat: chatRouter,
  message: messageRouter,
  presence: presenceRouter,
});

export type AppRouter = typeof appRouter;

// tRPC middleware
app.use(
  '/trpc',
  createExpressMiddleware({
    router: appRouter,
    createContext: ({ req }) => createContext({ req }),
  })
);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;

// Create HTTP server
const server = createServer(app);

// Initialize Socket.IO server
const socketManager = new SocketManager(server);

// Make socketManager available globally for message broadcasting
(global as any).socketManager = socketManager;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 tRPC endpoint: http://localhost:${PORT}/trpc`);
  console.log(`🔌 Socket.IO endpoint: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});
