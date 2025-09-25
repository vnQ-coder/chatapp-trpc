import { z } from 'zod';
import { router, protectedProcedure } from '../lib/trpc';

export const messageRouter = router({
  // Send a message
  sendMessage: protectedProcedure
    .input(
      z.object({
        chatRoomId: z.string(),
        content: z.string().min(1).max(2000),
        type: z.enum(['TEXT', 'IMAGE', 'FILE', 'SYSTEM']).default('TEXT'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { chatRoomId, content, type } = input;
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

      // Create message
      const message = await ctx.db.message.create({
        data: {
          content,
          type,
          senderId: userId,
          chatRoomId,
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          chatRoom: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // Update chat room's updatedAt timestamp
      await ctx.db.chatRoom.update({
        where: { id: chatRoomId },
        data: { updatedAt: new Date() },
      });

      // Broadcast message via Socket.IO
      const socketManager = (global as any).socketManager;
      if (socketManager) {
        socketManager.broadcastMessage(chatRoomId, message);
        console.log('📨 Message broadcasted via Socket.IO:', message.id);
      }

      return message;
    }),

  // Get messages for a chat room
  getMessages: protectedProcedure
    .input(
      z.object({
        chatRoomId: z.string(),
        limit: z.number().min(1).max(100).default(50),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { chatRoomId, limit, cursor } = input;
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

      const messages = await ctx.db.message.findMany({
        where: { chatRoomId },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit + 1,
        ...(cursor && {
          cursor: { id: cursor },
          skip: 1,
        }),
      });

      let nextCursor: typeof cursor | undefined = undefined;
      if (messages.length > limit) {
        const nextItem = messages.pop();
        nextCursor = nextItem?.id;
      }

      return {
        messages: messages.reverse(),
        nextCursor,
      };
    }),

  // Delete a message
  deleteMessage: protectedProcedure
    .input(z.object({ messageId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { messageId } = input;
      const userId = ctx.user.id;

      // Check if user is the sender of this message
      const message = await ctx.db.message.findUnique({
        where: { id: messageId },
        include: { chatRoom: true },
      });

      if (!message) {
        throw new Error('Message not found');
      }

      if (message.senderId !== userId) {
        throw new Error('You can only delete your own messages');
      }

      await ctx.db.message.delete({
        where: { id: messageId },
      });

      return { success: true };
    }),

  // Edit a message
  editMessage: protectedProcedure
    .input(
      z.object({
        messageId: z.string(),
        content: z.string().min(1).max(2000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { messageId, content } = input;
      const userId = ctx.user.id;

      // Check if user is the sender of this message
      const message = await ctx.db.message.findUnique({
        where: { id: messageId },
      });

      if (!message) {
        throw new Error('Message not found');
      }

      if (message.senderId !== userId) {
        throw new Error('You can only edit your own messages');
      }

      const updatedMessage = await ctx.db.message.update({
        where: { id: messageId },
        data: { content },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      return updatedMessage;
    }),
});
