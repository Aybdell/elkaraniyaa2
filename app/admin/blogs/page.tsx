'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { getBlogs, deleteBlog, updateBlogStatus, Blog, BlogListResponse } from '../../../utils/blogApi';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState<Blog | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBlogs();
  }, [currentPage, filterStatus]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await getBlogs({
        page: currentPage,
        limit: 10,
        search: searchTerm,
        status: filterStatus
      });

      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data) {
        setBlogs(response.data.blogs);
        setTotalPages(response.data.metadata.pages);
        setTotalBlogs(response.data.metadata.total);
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setError('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchBlogs();
  };

  const handleStatusFilterChange = (status: 'all' | 'published' | 'draft') => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const handleDelete = (blog: Blog) => {
    setBlogToDelete(blog);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!blogToDelete) return;
    
    try {
      const response = await deleteBlog(blogToDelete.id);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      // Refresh the current page or go to previous page if current page is empty
      if (blogs.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchBlogs();
      }
      
      setShowDeleteModal(false);
      setBlogToDelete(null);
    } catch (error) {
      console.error('Error deleting blog:', error);
      setError('Failed to delete blog');
    }
  };

  const togglePublishStatus = async (blog: Blog) => {
    try {
      const response = await updateBlogStatus(blog.id, !blog.published);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      // Update local state
      setBlogs(blogs.map(b => 
        b.id === blog.id ? { ...b, published: !b.published } : b
      ));
    } catch (error) {
      console.error('Error updating blog status:', error);
      setError('Failed to update blog status');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && blogs.length === 0) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading blogs...</p>
      </div>
    );
  }

  return (
    <div className={styles.blogsContainer}>
      <div className={styles.blogsHeader}>
        <div className={styles.headerContent}>
          <h1>Blog Management</h1>
          <p>Create, edit, and manage your blog posts</p>
        </div>
        <Link href="/admin/blogs/new" className={styles.createButton}>
          <span>✏️</span>
          Create New Blog
        </Link>
      </div>

      {/* Filters and Search */}
      <div className={styles.filtersSection}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className={styles.searchInput}
          />
          <button onClick={handleSearch} className={styles.searchButton}>
            🔍 Search
          </button>
        </div>
        
        <div className={styles.statusFilter}>
          <select
            value={filterStatus}
            onChange={(e) => handleStatusFilterChange(e.target.value as 'all' | 'published' | 'draft')}
            className={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className={styles.errorMessage}>
          {error}
          <button onClick={() => setError('')} className={styles.errorClose}>×</button>
        </div>
      )}

      {/* Blogs List */}
      <div className={styles.blogsList}>
        {blogs.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📝</div>
            <h3>No blogs found</h3>
            <p>{searchTerm || filterStatus !== 'all' ? 'Try adjusting your search or filters' : 'Create your first blog post to get started'}</p>
            {!searchTerm && filterStatus === 'all' && (
              <Link href="/admin/blogs/new" className={styles.emptyButton}>
                Create Blog Post
              </Link>
            )}
          </div>
        ) : (
          blogs.map(blog => (
            <div key={blog.id} className={styles.blogCard}>
              <div className={styles.blogImage}>
                {blog.image ? (
                  <img src={blog.image} alt={blog.title} />
                ) : (
                  <div className={styles.placeholderImage}>📝</div>
                )}
              </div>
              
              <div className={styles.blogContent}>
                <div className={styles.blogHeader}>
                  <h3>{blog.title}</h3>
                  <div className={styles.blogMeta}>
                    <span className={styles.blogDate}>
                      {formatDate(blog.created_at)}
                    </span>
                    <span className={`${styles.blogStatus} ${blog.published ? styles.published : styles.draft}`}>
                      {blog.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>
                
                <p className={styles.blogExcerpt}>
                  {blog.content.length > 150 
                    ? `${blog.content.substring(0, 150)}...` 
                    : blog.content
                  }
                </p>
                
                <div className={styles.blogTags}>
                  {blog.tags && Array.isArray(blog.tags) && blog.tags.length > 0 ? (
                    blog.tags.map(tag => (
                      <span key={tag} className={styles.tag}>
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className={styles.noTags}>No tags</span>
                  )}
                </div>
              </div>
              
              <div className={styles.blogActions}>
                <Link href={`/admin/blogs/${blog.id}/edit`} className={styles.editButton}>
                  ✏️ Edit
                </Link>
                <button
                  onClick={() => togglePublishStatus(blog)}
                  className={`${styles.publishButton} ${blog.published ? styles.unpublish : ''}`}
                >
                  {blog.published ? '🚫 Unpublish' : '✅ Publish'}
                </button>
                <button
                  onClick={() => handleDelete(blog)}
                  className={styles.deleteButton}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className={styles.paginationButton}
          >
            ← Previous
          </button>
          
          <div className={styles.pageInfo}>
            Page {currentPage} of {totalPages} ({totalBlogs} total blogs)
          </div>
          
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={styles.paginationButton}
          >
            Next →
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className={styles.modalOverlay} onClick={() => setShowDeleteModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete "{blogToDelete?.title}"? This action cannot be undone.</p>
            <div className={styles.modalActions}>
              <button
                onClick={() => setShowDeleteModal(false)}
                className={styles.cancelButton}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className={styles.confirmDeleteButton}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
