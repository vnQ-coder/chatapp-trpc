import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';

// Define the AppRouter type locally
export type AppRouter = {
  auth: {
    register: any;
    login: any;
    me: any;
    logout: any;
  };
  chat: {
    getChatRooms: any;
    getAvailableChatRooms: any;
    getChatRoom: any;
    createChatRoom: any;
    joinChatRoom: any;
    leaveChatRoom: any;
  };
  message: {
    sendMessage: any;
    getMessages: any;
    deleteMessage: any;
    editMessage: any;
  };
  presence: {
    updatePresence: any;
    startTyping: any;
    stopTyping: any;
    getTypingUsers: any;
    getOnlineUsers: any;
  };
};

export const trpc = createTRPCReact<AppRouter>();

export const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/trpc',
      // You can add headers here for authentication
      headers() {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('token');
          return {
            authorization: token ? `Bearer ${token}` : '',
          };
        }
        return {};
      },
    }),
  ],
});
