import { z } from 'zod';
import { router, protectedProcedure } from '../lib/trpc';

// In-memory store for typing indicators and presence
// In production, you'd use Redis or similar
const typingUsers = new Map<string, Set<string>>(); // chatRoomId -> Set of userIds
const onlineUsers = new Set<string>();

export const presenceRouter = router({
  // Update user's online status
  updatePresence: protectedProcedure
    .input(
      z.object({
        isOnline: z.boolean(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { isOnline } = input;
      const userId = ctx.user.id;

      // Update database
      await ctx.db.user.update({
        where: { id: userId },
        data: { isOnline, lastSeen: new Date() },
      });

      // Update in-memory store
      if (isOnline) {
        onlineUsers.add(userId);
      } else {
        onlineUsers.delete(userId);
      }

      return { success: true };
    }),

  // Start typing indicator
  startTyping: protectedProcedure
    .input(z.object({ chatRoomId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { chatRoomId } = input;
      const userId = ctx.user.id;

      // Check if user is member of this chat room
      const membership = await ctx.db.membership.findUnique({
        where: {
          userId_chatRoomId: {
            userId,
            chatRoomId,
          },
        },
      });

      if (!membership) {
        throw new Error('You are not a member of this chat room');
      }

      // Add user to typing set
      if (!typingUsers.has(chatRoomId)) {
        typingUsers.set(chatRoomId, new Set());
      }
      typingUsers.get(chatRoomId)!.add(userId);

      return { success: true };
    }),

  // Stop typing indicator
  stopTyping: protectedProcedure
    .input(z.object({ chatRoomId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { chatRoomId } = input;
      const userId = ctx.user.id;

      // Remove user from typing set
      const typingSet = typingUsers.get(chatRoomId);
      if (typingSet) {
        typingSet.delete(userId);
        if (typingSet.size === 0) {
          typingUsers.delete(chatRoomId);
        }
      }

      return { success: true };
    }),

  // Get typing users for a chat room
  getTypingUsers: protectedProcedure
    .input(z.object({ chatRoomId: z.string() }))
    .query(async ({ input, ctx }) => {
      const { chatRoomId } = input;
      const userId = ctx.user.id;

      // Check if user is member of this chat room
      const membership = await ctx.db.membership.findUnique({
        where: {
          userId_chatRoomId: {
            userId,
            chatRoomId,
          },
        },
      });

      if (!membership) {
        throw new Error('You are not a member of this chat room');
      }

      const typingUserIds = Array.from(typingUsers.get(chatRoomId) || []);
      
      if (typingUserIds.length === 0) {
        return [];
      }

      // Get user details for typing users
      const typingUsers = await ctx.db.user.findMany({
        where: {
          id: { in: typingUserIds },
        },
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      });

      return typingUsers;
    }),

  // Get online users
  getOnlineUsers: protectedProcedure.query(async ({ ctx }) => {
    const onlineUserIds = Array.from(onlineUsers);
    
    if (onlineUserIds.length === 0) {
      return [];
    }

    const users = await ctx.db.user.findMany({
      where: {
        id: { in: onlineUserIds },
      },
      select: {
        id: true,
        username: true,
        avatar: true,
        isOnline: true,
        lastSeen: true,
      },
    });

    return users;
  }),
});
