import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { useAppStore } from '@/lib/store';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface CreateChatRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateChatRoomModal({ isOpen, onClose }: CreateChatRoomModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'GROUP' as 'PRIVATE' | 'GROUP',
  });
  const [error, setError] = useState('');

  const { setCurrentChatRoom } = useAppStore();

  const createChatRoomMutation = trpc.chat.createChatRoom.useMutation({
    onSuccess: (chatRoom) => {
      setCurrentChatRoom(chatRoom);
      onClose();
      setFormData({ name: '', description: '', type: 'GROUP' });
      setError('');
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Chat room name is required');
      return;
    }

    createChatRoomMutation.mutate({
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      type: formData.type,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Create New Chat</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Chat Name *
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="Enter chat name"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input"
              rows={3}
              placeholder="Enter chat description (optional)"
            />
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              Chat Type
            </label>
            <select
              id="type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'PRIVATE' | 'GROUP' })}
              className="input"
            >
              <option value="GROUP">Group Chat</option>
              <option value="PRIVATE">Private Chat</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createChatRoomMutation.isLoading}
              className="btn btn-primary"
            >
              {createChatRoomMutation.isLoading ? 'Creating...' : 'Create Chat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
