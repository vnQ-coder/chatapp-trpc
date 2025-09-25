import { z } from 'zod';
import { router, protectedProcedure } from '../lib/trpc';

export const chatRouter = router({
  // Get all available chat rooms (public groups that user can join)
  getAvailableChatRooms: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const availableChatRooms = await ctx.db.chatRoom.findMany({
      where: {
        type: 'GROUP', // Only show group chats
        members: {
          none: {
            userId, // Exclude rooms where user is already a member
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return availableChatRooms;
  }),

  // Get all chat rooms for a user
  getChatRooms: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const chatRooms = await ctx.db.chatRoom.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
              },
            },
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return chatRooms;
  }),

  // Get a specific chat room with messages
  getChatRoom: protectedProcedure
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

      const chatRoom = await ctx.db.chatRoom.findUnique({
        where: { id: chatRoomId },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                  isOnline: true,
                },
              },
            },
          },
          messages: {
            include: {
              sender: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                },
              },
            },
            orderBy: { createdAt: 'asc' },
          },
          createdBy: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      return chatRoom;
    }),

  // Create a new chat room
  createChatRoom: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(50),
        description: z.string().optional(),
        type: z.enum(['PRIVATE', 'GROUP']).default('GROUP'),
        memberIds: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { name, description, type, memberIds = [] } = input;
      const userId = ctx.user.id;

      const chatRoom = await ctx.db.chatRoom.create({
        data: {
          name,
          description,
          type,
          createdById: userId,
          members: {
            create: [
              {
                userId,
                role: 'ADMIN',
              },
              ...memberIds.map((memberId) => ({
                userId: memberId,
                role: 'MEMBER',
              })),
            ],
          },
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                  isOnline: true,
                },
              },
            },
          },
          createdBy: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      return chatRoom;
    }),

  // Join a chat room
  joinChatRoom: protectedProcedure
    .input(z.object({ chatRoomId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { chatRoomId } = input;
      const userId = ctx.user.id;

      // Check if user is already a member
      const existingMembership = await ctx.db.membership.findUnique({
        where: {
          userId_chatRoomId: {
            userId,
            chatRoomId,
          },
        },
      });

      if (existingMembership) {
        throw new Error('You are already a member of this chat room');
      }

      // Create membership
      const membership = await ctx.db.membership.create({
        data: {
          userId,
          chatRoomId,
          role: 'MEMBER',
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
              isOnline: true,
            },
          },
          chatRoom: {
            include: {
              members: {
                include: {
                  user: {
                    select: {
                      id: true,
                      username: true,
                      avatar: true,
                      isOnline: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      return membership;
    }),

  // Leave a chat room
  leaveChatRoom: protectedProcedure
    .input(z.object({ chatRoomId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { chatRoomId } = input;
      const userId = ctx.user.id;

      await ctx.db.membership.delete({
        where: {
          userId_chatRoomId: {
            userId,
            chatRoomId,
          },
        },
      });

      return { success: true };
    }),
});
