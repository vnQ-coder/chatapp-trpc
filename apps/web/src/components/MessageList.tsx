import { useEffect, useRef } from 'react';

interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  createdAt: string;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
}

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
}

export default function MessageList({ messages, currentUserId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  };

  const groupMessages = (messages: Message[]) => {
    const grouped: Array<{ messages: Message[]; sender: Message['sender']; timestamp: string }> = [];
    
    messages.forEach((message) => {
      const lastGroup = grouped[grouped.length - 1];
      
      if (lastGroup && lastGroup.sender.id === message.sender.id) {
        // Same sender, add to existing group
        lastGroup.messages.push(message);
      } else {
        // New sender, create new group
        grouped.push({
          messages: [message],
          sender: message.sender,
          timestamp: message.createdAt,
        });
      }
    });
    
    return grouped;
  };

  const groupedMessages = groupMessages(messages);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-lg font-medium">No messages yet</p>
          <p className="text-sm">Start the conversation by sending a message!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {groupedMessages.map((group, groupIndex) => (
        <div key={`${group.sender.id}-${groupIndex}`} className="space-y-1">
          {/* Sender info for first message in group */}
          <div className="flex items-center space-x-2 mb-1">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-medium text-sm">
                {group.sender.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-900">
                {group.sender.username}
              </span>
              <span className="text-xs text-gray-500">
                {formatMessageTime(group.timestamp)}
              </span>
            </div>
          </div>

          {/* Messages in group */}
          <div className="ml-10 space-y-1">
            {group.messages.map((message, messageIndex) => (
              <div
                key={message.id}
                className={`message-bubble ${
                  message.sender.id === currentUserId
                    ? 'message-sent'
                    : 'message-received'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                </p>
                {messageIndex === group.messages.length - 1 && (
                  <p className="text-xs opacity-70 mt-1">
                    {formatMessageTime(message.createdAt)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
