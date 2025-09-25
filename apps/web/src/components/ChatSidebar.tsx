import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { trpc } from '@/lib/trpc';
import { PlusIcon, MagnifyingGlassIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import CreateChatRoomModal from './CreateChatRoomModal';

export default function ChatSidebar() {
  const { chatRooms, currentChatRoom, setCurrentChatRoom, sidebarOpen, setSidebarOpen } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAvailableGroups, setShowAvailableGroups] = useState(false);

  const { data: chatRoomsData, isLoading } = trpc.chat.getChatRooms.useQuery();
  const { data: availableGroupsData, isLoading: isLoadingAvailable } = trpc.chat.getAvailableChatRooms.useQuery();
  
  const joinChatRoomMutation = trpc.chat.joinChatRoom.useMutation({
    onSuccess: () => {
      // Refetch chat rooms to update the list
      window.location.reload();
    },
  });

  // Update store when data changes
  React.useEffect(() => {
    if (chatRoomsData) {
      useAppStore.getState().setChatRooms(chatRoomsData);
    }
  }, [chatRoomsData]);

  const filteredChatRooms = chatRooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleChatRoomSelect = (chatRoom: any) => {
    setCurrentChatRoom(chatRoom);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleJoinGroup = (chatRoomId: string) => {
    joinChatRoomMutation.mutate({ chatRoomId });
  };

  if (isLoading) {
    return (
      <div className="h-full bg-white border-r border-gray-200 p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="h-full bg-white border-r border-gray-200 flex flex-col">
        {/* Search and Create */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              title="Create new chat"
            >
              <PlusIcon className="w-5 h-5" />
            </button>
          </div>
          
          {/* Toggle for Available Groups */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAvailableGroups(!showAvailableGroups)}
              className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <UserGroupIcon className="w-4 h-4" />
              <span>Available Groups</span>
            </button>
          </div>
        </div>

        {/* Chat Rooms List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-2">
            <h3 className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              My Chats
            </h3>
            <div className="mt-2 space-y-1">
              {filteredChatRooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => handleChatRoomSelect(room)}
                  className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${
                    currentChatRoom?.id === room.id
                      ? 'bg-primary-50 border border-primary-200'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-medium text-sm">
                        {room.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {room.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(room.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {room.messages[0]?.content || 'No messages yet'}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="flex -space-x-1">
                          {room.members.slice(0, 3).map((member, index) => (
                            <div
                              key={member.id}
                              className="w-5 h-5 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center text-xs"
                              style={{ zIndex: 3 - index }}
                            >
                              {member.user.username.charAt(0).toUpperCase()}
                            </div>
                          ))}
                          {room.members.length > 3 && (
                            <div className="w-5 h-5 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs text-gray-600">
                              +{room.members.length - 3}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {room.members.length} member{room.members.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            {/* Available Groups Section */}
            {showAvailableGroups && (
              <div className="mt-6">
                <h3 className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Available Groups
                </h3>
                <div className="mt-2 space-y-1">
                  {isLoadingAvailable ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
                      ))}
                    </div>
                  ) : availableGroupsData && availableGroupsData.length > 0 ? (
                    availableGroupsData.map((room) => (
                      <div
                        key={room.id}
                        className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                              <span className="text-primary-600 font-medium text-sm">
                                {room.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {room.name}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {room.description || 'No description'}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <div className="flex -space-x-1">
                                  {room.members.slice(0, 3).map((member, index) => (
                                    <div
                                      key={member.id}
                                      className="w-5 h-5 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center text-xs"
                                      style={{ zIndex: 3 - index }}
                                    >
                                      {member.user.username.charAt(0).toUpperCase()}
                                    </div>
                                  ))}
                                  {room.members.length > 3 && (
                                    <div className="w-5 h-5 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs text-gray-600">
                                      +{room.members.length - 3}
                                    </div>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500">
                                  {room.members.length} member{room.members.length !== 1 ? 's' : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleJoinGroup(room.id)}
                            disabled={joinChatRoomMutation.isLoading}
                            className="px-3 py-1 text-xs bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {joinChatRoomMutation.isLoading ? 'Joining...' : 'Join'}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500 text-sm">
                      No available groups to join
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateChatRoomModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </>
  );
}
