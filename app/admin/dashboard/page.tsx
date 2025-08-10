'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBlogs: 0,
    publishedBlogs: 0,
    totalResources: 0,
    totalTags: 0
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
    // TODO: Fetch actual statistics from API
    setStats({
      totalBlogs: 12,
      publishedBlogs: 8,
      totalResources: 15,
      totalTags: 6
    });
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (session?.user?.role !== 'admin') {
    return null;
  }

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.dashboardHeader}>
        <h1>Welcome back, {session.user.name || 'Admin'}! 👋</h1>
        <p>Here's what's happening with your content today.</p>
      </div>

      {/* Statistics Grid */}
      <div className={styles.statsGrid}>
        <div className={styles.statsCard}>
          <div className={styles.statsIcon}>📝</div>
          <div className={styles.statsContent}>
            <h3>Total Blogs</h3>
            <p className={styles.statsNumber}>{stats.totalBlogs}</p>
            <span className={styles.statsLabel}>Blog posts</span>
          </div>
        </div>

        <div className={styles.statsCard}>
          <div className={styles.statsIcon}>✅</div>
          <div className={styles.statsContent}>
            <h3>Published</h3>
            <p className={styles.statsNumber}>{stats.publishedBlogs}</p>
            <span className={styles.statsLabel}>Live posts</span>
          </div>
        </div>

        <div className={styles.statsCard}>
          <div className={styles.statsIcon}>📁</div>
          <div className={styles.statsContent}>
            <h3>Resources</h3>
            <p className={styles.statsNumber}>{stats.totalResources}</p>
            <span className={styles.statsLabel}>Files & links</span>
          </div>
        </div>

        <div className={styles.statsCard}>
          <div className={styles.statsIcon}>🏷️</div>
          <div className={styles.statsContent}>
            <h3>Tags</h3>
            <p className={styles.statsNumber}>{stats.totalTags}</p>
            <span className={styles.statsLabel}>Categories</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <h2>Quick Actions</h2>
        <div className={styles.actionButtons}>
          <Link href="/admin/blogs/new" className={styles.actionButton}>
            <span className={styles.actionIcon}>✏️</span>
            <div className={styles.actionContent}>
              <h4>Create New Blog</h4>
              <p>Write and publish a new blog post</p>
            </div>
            <span className={styles.actionArrow}>→</span>
          </Link>

          <Link href="/admin/resources/new" className={styles.actionButton}>
            <span className={styles.actionIcon}>📤</span>
            <div className={styles.actionContent}>
              <h4>Upload Resource</h4>
              <p>Add new files and resources</p>
            </div>
            <span className={styles.actionArrow}>→</span>
          </Link>

          <Link href="/admin/tags/new" className={styles.actionButton}>
            <span className={styles.actionIcon}>🏷️</span>
            <div className={styles.actionContent}>
              <h4>Create Tag</h4>
              <p>Add new categories and tags</p>
            </div>
            <span className={styles.actionArrow}>→</span>
          </Link>

          <Link href="/admin/blogs" className={styles.actionButton}>
            <span className={styles.actionIcon}>📋</span>
            <div className={styles.actionContent}>
              <h4>Manage Blogs</h4>
              <p>Edit, delete, and organize posts</p>
            </div>
            <span className={styles.actionArrow}>→</span>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className={styles.recentActivity}>
        <h2>Recent Activity</h2>
        <div className={styles.activityList}>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}>📝</div>
            <div className={styles.activityContent}>
              <p><strong>New blog post published:</strong> "Getting Started with Elkarania"</p>
              <span className={styles.activityTime}>2 hours ago</span>
            </div>
          </div>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}>📁</div>
            <div className={styles.activityContent}>
              <p><strong>Resource uploaded:</strong> "Patient Guide PDF"</p>
              <span className={styles.activityTime}>1 day ago</span>
            </div>
          </div>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}>🏷️</div>
            <div className={styles.activityContent}>
              <p><strong>New tag created:</strong> "Healthcare Tips"</p>
              <span className={styles.activityTime}>3 days ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
