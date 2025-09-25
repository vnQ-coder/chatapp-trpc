import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface AuthenticatedSocket {
  userId?: string;
  username?: string;
}

class SocketManager {
  private io: SocketIOServer;
  private connectedUsers = new Map<string, AuthenticatedSocket>();

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });
    this.setupSocketHandlers();
  }

  private setupSocketHandlers() {
    this.io.on('connection', async (socket) => {
      console.log('🔌 Client connected:', socket.id);

      // Handle authentication
      socket.on('authenticate', async (data: { userId: string }) => {
        try {
          const user = await prisma.user.findUnique({
            where: { id: data.userId },
            select: { id: true, username: true, email: true, avatar: true, isOnline: true },
          });

          if (!user) {
            socket.emit('auth_error', { message: 'User not found' });
            return;
          }

          // Store user info
          (socket as any).userId = user.id;
          (socket as any).username = user.username;
          this.connectedUsers.set(socket.id, {
            userId: user.id,
            username: user.username,
          });

          // Join user to their personal room
          socket.join(`user:${user.id}`);

          // Update user online status
          await prisma.user.update({
            where: { id: user.id },
            data: { isOnline: true, lastSeen: new Date() },
          });

          socket.emit('authenticated', { user });
          console.log(`🔌 User ${user.username} (${user.id}) authenticated`);

          // Broadcast user online status
          socket.broadcast.emit('user_online', { user });
        } catch (error) {
          console.error('Authentication error:', error);
          socket.emit('auth_error', { message: 'Authentication failed' });
        }
      });

      // Handle joining chat room
      socket.on('join_room', (data: { chatRoomId: string }) => {
        socket.join(`room:${data.chatRoomId}`);
        console.log(`🔌 User joined room: ${data.chatRoomId}`);
      });

      // Handle leaving chat room
      socket.on('leave_room', (data: { chatRoomId: string }) => {
        socket.leave(`room:${data.chatRoomId}`);
        console.log(`🔌 User left room: ${data.chatRoomId}`);
      });

      // Handle typing indicators
      socket.on('typing_start', (data: { chatRoomId: string }) => {
        const user = this.connectedUsers.get(socket.id);
        if (user) {
          socket.to(`room:${data.chatRoomId}`).emit('user_typing', {
            chatRoomId: data.chatRoomId,
            user: { id: user.userId, username: user.username },
            isTyping: true,
          });
        }
      });

      socket.on('typing_stop', (data: { chatRoomId: string }) => {
        const user = this.connectedUsers.get(socket.id);
        if (user) {
          socket.to(`room:${data.chatRoomId}`).emit('user_typing', {
            chatRoomId: data.chatRoomId,
            user: { id: user.userId, username: user.username },
            isTyping: false,
          });
        }
      });

      // Handle disconnect
      socket.on('disconnect', async () => {
        const user = this.connectedUsers.get(socket.id);
        if (user) {
          // Update user offline status
          await prisma.user.update({
            where: { id: user.userId },
            data: { isOnline: false, lastSeen: new Date() },
          });

          // Broadcast user offline status
          socket.broadcast.emit('user_offline', { user: { id: user.userId, username: user.username } });
          console.log(`🔌 User ${user.username} disconnected`);
        }
        this.connectedUsers.delete(socket.id);
      });
    });
  }

  // Broadcast message to chat room
  public broadcastMessage(chatRoomId: string, message: any) {
    this.io.to(`room:${chatRoomId}`).emit('new_message', message);
  }

  // Broadcast typing indicator
  public broadcastTyping(chatRoomId: string, user: any, isTyping: boolean) {
    this.io.to(`room:${chatRoomId}`).emit('user_typing', {
      chatRoomId,
      user,
      isTyping,
    });
  }

  // Get connected users count
  public getConnectedUsersCount(): number {
    return this.connectedUsers.size;
  }
}

export default SocketManager;
