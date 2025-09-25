import { io, Socket } from 'socket.io-client';
import { useAppStore } from './store';

class SocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(userId: string) {
    if (this.socket?.connected) {
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    console.log('🔌 Connecting to Socket.IO:', socketUrl);
    
    this.socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('🔌 Socket.IO connected');
      this.reconnectAttempts = 0;
      
      // Authenticate with the server
      this.socket?.emit('authenticate', { userId });
    });

    this.socket.on('authenticated', (data: { user: any }) => {
      console.log('🔌 Socket.IO authenticated:', data.user.username);
    });

    this.socket.on('auth_error', (error: { message: string }) => {
      console.error('🔌 Socket.IO auth error:', error.message);
    });

    this.socket.on('new_message', (message: any) => {
      console.log('📨 New message received:', message);
      const { currentChatRoom, messages } = useAppStore.getState();
      
      // Only add message if it's for the current chat room and not already present
      if (currentChatRoom?.id === message.chatRoom?.id && 
          !messages.some(m => m.id === message.id)) {
        useAppStore.getState().addMessage(message);
      }
    });

    this.socket.on('user_typing', (data: { chatRoomId: string; user: any; isTyping: boolean }) => {
      const { currentChatRoom, typingUsers } = useAppStore.getState();
      
      if (currentChatRoom?.id === data.chatRoomId) {
        if (data.isTyping) {
          const isAlreadyTyping = typingUsers.some(u => u.id === data.user.id);
          if (!isAlreadyTyping) {
            useAppStore.getState().setTypingUsers([...typingUsers, data.user]);
          }
        } else {
          useAppStore.getState().setTypingUsers(
            typingUsers.filter(u => u.id !== data.user.id)
          );
        }
      }
    });

    this.socket.on('user_online', (data: { user: any }) => {
      console.log('👤 User came online:', data.user.username);
    });

    this.socket.on('user_offline', (data: { user: any }) => {
      console.log('👤 User went offline:', data.user.username);
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Socket.IO disconnected');
      this.attemptReconnect(userId);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('🔌 Socket.IO connection error:', error);
      this.attemptReconnect(userId);
    });
  }

  private attemptReconnect(userId: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect(userId);
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('❌ Max reconnection attempts reached');
    }
  }

  joinRoom(chatRoomId: string) {
    if (this.socket?.connected) {
      this.socket.emit('join_room', { chatRoomId });
    }
  }

  leaveRoom(chatRoomId: string) {
    if (this.socket?.connected) {
      this.socket.emit('leave_room', { chatRoomId });
    }
  }

  sendTyping(chatRoomId: string, isTyping: boolean) {
    if (this.socket?.connected) {
      this.socket.emit(isTyping ? 'typing_start' : 'typing_stop', { chatRoomId });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketManager = new SocketManager();
