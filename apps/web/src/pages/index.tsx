import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAppStore } from '@/lib/store';
import LoginForm from '@/components/LoginForm';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/chat');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null; // Will redirect to /chat
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            ChatApp
          </h1>
          <p className="text-gray-600">
            Real-time messaging with tRPC and WebSockets
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
