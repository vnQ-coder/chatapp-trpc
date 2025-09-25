import { useAppStore } from '@/lib/store';
import { PlusIcon, UserGroupIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

export default function WelcomeScreen() {
  const { setSidebarOpen } = useAppStore();

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto px-6">
        <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ChatBubbleLeftRightIcon className="w-12 h-12 text-primary-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome to ChatApp
        </h2>
        
        <p className="text-gray-600 mb-8">
          Select a chat from the sidebar to start messaging, or create a new chat room to get started.
        </p>

        <div className="space-y-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="btn btn-primary w-full flex items-center justify-center space-x-2"
          >
            <UserGroupIcon className="w-5 h-5" />
            <span>Browse Chats</span>
          </button>

          <button
            onClick={() => setSidebarOpen(true)}
            className="btn btn-secondary w-full flex items-center justify-center space-x-2"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Create New Chat</span>
          </button>
        </div>

        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
          <h3 className="font-medium text-gray-900 mb-2">Quick Tips</h3>
          <ul className="text-sm text-gray-600 space-y-1 text-left">
            <li>• Use the search bar to find specific chats</li>
            <li>• Create group chats for team discussions</li>
            <li>• See who's online with the green indicators</li>
            <li>• Typing indicators show when someone is writing</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
