import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  type: 'PRIVATE' | 'GROUP';
  createdAt: string;
  updatedAt: string;
  members: Array<{
    id: string;
    role: 'ADMIN' | 'MEMBER';
    user: {
      id: string;
      username: string;
      avatar?: string;
      isOnline: boolean;
    };
  }>;
  messages: Array<{
    id: string;
    content: string;
    type: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
    createdAt: string;
    sender: {
      id: string;
      username: string;
      avatar?: string;
    };
  }>;
  createdBy: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  createdAt: string;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
  chatRoom: {
    id: string;
    name: string;
  };
}

interface AppState {
  // Auth state
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  // Chat state
  currentChatRoom: ChatRoom | null;
  chatRooms: ChatRoom[];
  messages: Message[];
  typingUsers: Array<{
    id: string;
    username: string;
    avatar?: string;
  }>;

  // UI state
  sidebarOpen: boolean;
  loading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setCurrentChatRoom: (chatRoom: ChatRoom | null) => void;
  setChatRooms: (chatRooms: ChatRoom[]) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setTypingUsers: (users: Array<{ id: string; username: string; avatar?: string }>) => void;
  setSidebarOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      currentChatRoom: null,
      chatRooms: [],
      messages: [],
      typingUsers: [],
      sidebarOpen: true,
      loading: false,

      // Actions
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setCurrentChatRoom: (currentChatRoom) => set({ currentChatRoom }),
      setChatRooms: (chatRooms) => set({ chatRooms }),
      addMessage: (message) => set((state) => ({ 
        messages: [...state.messages, message] 
      })),
      setMessages: (messages) => set({ messages }),
      setTypingUsers: (typingUsers) => set({ typingUsers }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setLoading: (loading) => set({ loading }),
      logout: () => set({
        user: null,
        token: null,
        isAuthenticated: false,
        currentChatRoom: null,
        chatRooms: [],
        messages: [],
        typingUsers: [],
      }),
    }),
    {
      name: 'chatapp-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
