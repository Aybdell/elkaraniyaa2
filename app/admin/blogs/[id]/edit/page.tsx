'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import styles from '../../new/page.module.css';
import { getBlog, updateBlog, Blog } from '../../../../../utils/blogApi';

interface BlogForm {
  title: string;
  content: string;
  image: string | null;
  tags: string[];
  published: boolean;
}

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const blogId = params.id as string;
  
  const [formData, setFormData] = useState<BlogForm>({
    title: '',
    content: '',
    image: null,
    tags: [],
    published: false
  });
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (blogId) {
      fetchBlog();
    }
  }, [blogId]);

  const fetchBlog = async () => {
    try {
      setInitialLoading(true);
      setError('');
      
      const response = await getBlog(parseInt(blogId));
      
      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data) {
        const blog = response.data;
        setFormData({
          title: blog.title,
          content: blog.content,
          image: blog.image,
          tags: blog.tags || [],
          published: blog.published
        });
      }
    } catch (error) {
      console.error('Error fetching blog:', error);
      setError('Failed to fetch blog');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Please fill in title and content');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const blogData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        image: formData.image,
        tags: formData.tags,
        published: formData.published
      };

      const response = await updateBlog(parseInt(blogId), blogData);

      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data) {
        setSuccess('Blog updated successfully! Redirecting...');
        setTimeout(() => {
          router.push('/admin/blogs');
        }, 1500);
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      setError('Failed to update blog. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading blog...</p>
        </div>
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <h2>Error</h2>
          <p>{error}</p>
          <Link href="/admin/blogs" className={styles.backButton}>
            ← Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Edit Blog</h1>
          <p>Update your blog post</p>
        </div>
        <Link href="/admin/blogs" className={styles.backButton}>
          ← Back to Blogs
        </Link>
      </div>

      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Blog Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter blog title"
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="content">Content *</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              placeholder="Write your blog content here..."
              rows={12}
              required
              className={styles.textarea}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="image">Featured Image URL</label>
            <div className={styles.imageUpload}>
              <input
                type="text"
                id="image"
                name="image"
                value={formData.image || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                placeholder="Enter image URL (e.g., /images/blog-image.jpg)"
                className={styles.input}
              />
              <div className={styles.imageUploadContent}>
                {formData.image ? (
                  <div className={styles.imagePreview}>
                    <img
                      src={formData.image}
                      alt="Preview"
                      className={styles.previewImage}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <p className={styles.imageName}>{formData.image}</p>
                  </div>
                ) : (
                  <>
                    <div className={styles.uploadIcon}>🖼️</div>
                    <p className={styles.uploadText}>Enter image URL</p>
                    <p className={styles.uploadSubtext}>
                      Provide a valid image URL path
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="tags">Tags</label>
            <div className={styles.tagsContainer}>
              <div className={styles.tagInputContainer}>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInputKeyDown}
                  placeholder="Type tags and press Enter or comma"
                  className={styles.tagInput}
                />
                <button
                  type="button"
                  onClick={addTag}
                  className={styles.addTagButton}
                >
                  Add
                </button>
              </div>
              {formData.tags.length > 0 && (
                <div className={styles.tagsList}>
                  {formData.tags.map((tag, index) => (
                    <span key={index} className={styles.tag}>
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className={styles.removeTagButton}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="published"
                checked={formData.published}
                onChange={handleInputChange}
                className={styles.checkbox}
              />
              <span className={styles.checkboxText}>Publish immediately</span>
            </label>
            <p className={styles.checkboxHelp}>
              Check this to publish the blog post right away, or leave unchecked to save as draft
            </p>
          </div>

          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          {success && (
            <div className={styles.successMessage}>
              {success}
            </div>
          )}

          <div className={styles.formActions}>
            <Link href="/admin/blogs" className={styles.cancelButton}>
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading ? (
                <>
                  <div className={styles.spinner}></div>
                  Updating...
                </>
              ) : (
                'Update Blog'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
