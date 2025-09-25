import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create demo users
  const hashedPassword = await bcrypt.hash('password123', 12);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        email: 'alice@example.com',
        username: 'alice',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
        isOnline: true,
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        username: 'bob',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
        isOnline: true,
      },
    }),
    prisma.user.upsert({
      where: { email: 'charlie@example.com' },
      update: {},
      create: {
        email: 'charlie@example.com',
        username: 'charlie',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
        isOnline: false,
      },
    }),
    prisma.user.upsert({
      where: { email: 'diana@example.com' },
      update: {},
      create: {
        email: 'diana@example.com',
        username: 'diana',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',
        isOnline: true,
      },
    }),
  ]);

  console.log('👥 Created users:', users.map(u => u.username));

  // Create demo chat rooms
  const generalChat = await prisma.chatRoom.create({
    data: {
      name: 'General',
      description: 'General discussion channel',
      type: 'GROUP',
      createdById: users[0].id,
      members: {
        create: [
          { userId: users[0].id, role: 'ADMIN' },
          { userId: users[1].id, role: 'MEMBER' },
          { userId: users[2].id, role: 'MEMBER' },
          { userId: users[3].id, role: 'MEMBER' },
        ],
      },
    },
  });

  const randomChat = await prisma.chatRoom.create({
    data: {
      name: 'Random',
      description: 'Random thoughts and memes',
      type: 'GROUP',
      createdById: users[1].id,
      members: {
        create: [
          { userId: users[1].id, role: 'ADMIN' },
          { userId: users[0].id, role: 'MEMBER' },
          { userId: users[3].id, role: 'MEMBER' },
        ],
      },
    },
  });

  const privateChat = await prisma.chatRoom.create({
    data: {
      name: 'Alice & Bob',
      type: 'PRIVATE',
      createdById: users[0].id,
      members: {
        create: [
          { userId: users[0].id, role: 'MEMBER' },
          { userId: users[1].id, role: 'MEMBER' },
        ],
      },
    },
  });

  console.log('💬 Created chat rooms:', [generalChat.name, randomChat.name, privateChat.name]);

  // Create demo messages
  const messages = [
    {
      content: 'Welcome to the General channel! 👋',
      senderId: users[0].id,
      chatRoomId: generalChat.id,
    },
    {
      content: 'Hey everyone! How is everyone doing?',
      senderId: users[1].id,
      chatRoomId: generalChat.id,
    },
    {
      content: 'Great! Just working on some cool projects 🚀',
      senderId: users[3].id,
      chatRoomId: generalChat.id,
    },
    {
      content: 'Check out this cool meme I found! 😂',
      senderId: users[1].id,
      chatRoomId: randomChat.id,
    },
    {
      content: 'Haha that\'s hilarious!',
      senderId: users[0].id,
      chatRoomId: randomChat.id,
    },
    {
      content: 'Hey Bob, how are you?',
      senderId: users[0].id,
      chatRoomId: privateChat.id,
    },
    {
      content: 'Hey Alice! I\'m doing great, thanks for asking!',
      senderId: users[1].id,
      chatRoomId: privateChat.id,
    },
  ];

  for (const message of messages) {
    await prisma.message.create({
      data: message,
    });
  }

  console.log('💬 Created demo messages');

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Demo accounts:');
  console.log('Email: alice@example.com | Password: password123');
  console.log('Email: bob@example.com | Password: password123');
  console.log('Email: charlie@example.com | Password: password123');
  console.log('Email: diana@example.com | Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
