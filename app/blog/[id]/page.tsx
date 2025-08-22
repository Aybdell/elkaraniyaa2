'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import styles from './page.module.css';
import Image from 'next/image';

interface BlogPost {
  id: number;
  title: string;
  content: string;
  image: string;
  created_at: string;
  tags: string;
}

export default function BlogPage() {
  const params = useParams();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/blog/${params.id}`);
        
        if (!response.ok) {
          throw new Error('Blog post not found');
        }

        const data = await response.json();
        setBlog(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load blog post');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBlog();
    }
  }, [params.id]);

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!blog) {
    return <div className={styles.error}>Blog post not found</div>;
  }

  return (
    <article className={styles.blogPost}>
      {blog.image && (
        <div className={styles.imageContainer}>
          <Image
            src={blog.image}
            alt={blog.title}
            width={800}
            height={400}
            className={styles.image}
          />
        </div>
      )}
      
      <div className={styles.content}>
        <h1 className={styles.title}>{blog.title}</h1>
        <div className={styles.metadata}>
          <time>{new Date(blog.created_at).toLocaleDateString()}</time>
          {blog.tags && (
            <div className={styles.tags}>
              {blog.tags.split(',').map((tag) => (
                <span key={tag} className={styles.tag}>{tag.trim()}</span>
              ))}
            </div>
          )}
        </div>
        <div 
          className={styles.body}
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </div>
    </article>
  );
}
