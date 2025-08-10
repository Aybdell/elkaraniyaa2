'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './layout.module.css';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status, router]);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/admin/login');
  };

  if (status === 'loading') {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <div className={styles.adminLayout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Elkarania Admin</h2>
        </div>
        
        <nav className={styles.sidebarNav}>
          <Link href="/admin/dashboard" className={styles.navLink}>
            <span className={styles.navIcon}>📊</span>
            Dashboard
          </Link>
          <Link href="/admin/blogs" className={styles.navLink}>
            <span className={styles.navIcon}>📝</span>
            Blogs
          </Link>
          <Link href="/admin/resources" className={styles.navLink}>
            <span className={styles.navIcon}>📁</span>
            Resources
          </Link>
          <Link href="/admin/tags" className={styles.navLink}>
            <span className={styles.navIcon}>🏷️</span>
            Tags
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <span className={styles.userAvatar}>👤</span>
            <span className={styles.userName}>{session?.user?.name || 'Admin'}</span>
          </div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            <span className={styles.logoutIcon}>🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button 
        className={styles.mobileMenuButton}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        ☰
      </button>

      {/* Mobile sidebar overlay */}
      {isMobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setIsMobileMenuOpen(false)}>
          <aside className={`${styles.sidebar} ${styles.mobileSidebar}`}>
            <div className={styles.sidebarHeader}>
              <h2>Elkarania Admin</h2>
              <button 
                className={styles.closeButton}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                ✕
              </button>
            </div>
            
            <nav className={styles.sidebarNav}>
              <Link href="/admin/dashboard" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>
                <span className={styles.navIcon}>📊</span>
                Dashboard
              </Link>
              <Link href="/admin/blogs" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>
                <span className={styles.navIcon}>📝</span>
                Blogs
              </Link>
              <Link href="/admin/resources" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>
                <span className={styles.navIcon}>📁</span>
                Resources
              </Link>
              <Link href="/admin/tags" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>
                <span className={styles.navIcon}>🏷️</span>
                Tags
              </Link>
            </nav>

            <div className={styles.sidebarFooter}>
              <div className={styles.userInfo}>
                <span className={styles.userAvatar}>👤</span>
                <span className={styles.userName}>{session?.user?.name || 'Admin'}</span>
              </div>
              <button onClick={handleLogout} className={styles.logoutButton}>
                <span className={styles.logoutIcon}>🚪</span>
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
