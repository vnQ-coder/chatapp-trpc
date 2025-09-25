import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { trpc } from '@/lib/trpc';
import { socketManager } from '@/lib/socket';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import { UserGroupIcon } from '@heroicons/react/24/outline';

interface ChatRoomProps {
  chatRoom: any;
}

export default function ChatRoom({ chatRoom }: ChatRoomProps) {
  const { user, messages, setMessages, typingUsers } = useAppStore();
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: messagesData, isLoading, refetch } = trpc.message.getMessages.useQuery({
    chatRoomId: chatRoom.id,
    limit: 50,
  });

  // Update messages when data changes
  useEffect(() => {
    if (messagesData?.messages) {
      setMessages(messagesData.messages);
    }
  }, [messagesData, setMessages]);

  // Join Socket.IO room when chat room changes
  useEffect(() => {
    if (chatRoom?.id) {
      socketManager.joinRoom(chatRoom.id);
    }
  }, [chatRoom?.id]);

  const sendMessageMutation = trpc.message.sendMessage.useMutation({
    onSuccess: (newMessage) => {
      // Message will be added via Socket.IO event, no need to add here
      console.log('📨 Message sent successfully:', newMessage.id);
    },
  });

  const handleSendMessage = (content: string) => {
    if (!content.trim()) return;

    sendMessageMutation.mutate({
      chatRoomId: chatRoom.id,
      content: content.trim(),
    });
  };

  const handleTyping = (isTyping: boolean) => {
    if (isTyping) {
      socketManager.sendTyping(chatRoom.id, true);
      setIsTyping(true);

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to stop typing
      typingTimeoutRef.current = setTimeout(() => {
        socketManager.sendTyping(chatRoom.id, false);
        setIsTyping(false);
      }, 3000);
    } else {
      socketManager.sendTyping(chatRoom.id, false);
      setIsTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Chat Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-medium">
                {chatRoom.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {chatRoom.name}
              </h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <UserGroupIcon className="w-4 h-4" />
                <span>{chatRoom.members.length} member{chatRoom.members.length !== 1 ? 's' : ''}</span>
                {chatRoom.type === 'GROUP' && (
                  <>
                    <span>•</span>
                    <span>Group chat</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <MessageList messages={messages} currentUserId={user?.id} />
        <TypingIndicator typingUsers={typingUsers} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 px-6 py-4">
        <MessageInput
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          disabled={sendMessageMutation.isLoading}
        />
      </div>
    </div>
  );
}
