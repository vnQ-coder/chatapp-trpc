import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAppStore } from '@/lib/store';
import { socketManager } from '@/lib/socket';
import ChatLayout from '@/components/ChatLayout';
import ChatSidebar from '@/components/ChatSidebar';
import ChatRoom from '@/components/ChatRoom';
import WelcomeScreen from '@/components/WelcomeScreen';

export default function ChatPage() {
  const router = useRouter();
  const { isAuthenticated, user, token, currentChatRoom, sidebarOpen } = useAppStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
      return;
    }

    // Connect to Socket.IO
    if (user?.id) {
      socketManager.connect(user.id);
    }

    // Cleanup on unmount
    return () => {
      socketManager.disconnect();
    };
  }, [isAuthenticated, user?.id, router]);

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <ChatLayout>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden`}>
          <ChatSidebar />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {currentChatRoom ? (
            <ChatRoom chatRoom={currentChatRoom} />
          ) : (
            <WelcomeScreen />
          )}
        </div>
      </div>
    </ChatLayout>
  );
}
