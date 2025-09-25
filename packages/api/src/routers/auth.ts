import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../lib/trpc';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../lib/constants';

export const authRouter = router({
  register: publicProcedure
    .input(
      z.object({
        username: z.string().min(3).max(20),
        email: z.string().email(),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { username, email, password } = input;

      // Check if user already exists
      const existingUser = await ctx.db.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        throw new Error('User already exists with this email or username');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const user = await ctx.db.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
        },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          createdAt: true,
        },
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: '7d',
      });

      return {
        user,
        token,
      };
    }),

  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Find user
      const user = await ctx.db.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Update online status
      await ctx.db.user.update({
        where: { id: user.id },
        data: { isOnline: true, lastSeen: new Date() },
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: '7d',
      });

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          isOnline: true,
        },
        token,
      };
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    // In a real app, you'd get user ID from JWT token
    const userId = 'user-id'; // This would come from ctx.user.id

    const user = await ctx.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }),

  logout: protectedProcedure.mutation(async ({ ctx }) => {
    // In a real app, you'd get user ID from JWT token
    const userId = 'user-id'; // This would come from ctx.user.id

    await ctx.db.user.update({
      where: { id: userId },
      data: { isOnline: false, lastSeen: new Date() },
    });

    return { success: true };
  }),
});
