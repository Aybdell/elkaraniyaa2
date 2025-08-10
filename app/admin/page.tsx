'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') {
      return; // Still loading, wait
    }
    
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      // User is authenticated as admin, redirect to dashboard
      router.push('/admin/dashboard');
    } else {
      // User is not authenticated or not admin, redirect to login
      router.push('/admin/login');
    }
  }, [session, status, router]);

  // Show loading while determining redirect
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontSize: '18px'
    }}>
      Redirecting...
    </div>
  );
}
