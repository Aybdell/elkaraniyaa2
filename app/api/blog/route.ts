// app/api/blog/route.ts
import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getServerSession } from 'next-auth/next';

// Helper function to generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// GET - Fetch all blogs with pagination and filtering
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'all';
  const offset = (page - 1) * limit;

  try {
    let whereClause = '';
    let params: any[] = [];

    if (search) {
      whereClause += ' WHERE (blogs.title LIKE ? OR blogs.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status !== 'all') {
      const published = status === 'published';
      whereClause += whereClause ? ' AND' : ' WHERE';
      whereClause += ' blogs.published = ?';
      params.push(published);
    }

    const [rows] = await pool.execute(
      `SELECT blogs.*, GROUP_CONCAT(tags.name) as tags
       FROM blogs 
       LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
       LEFT JOIN tags ON blog_tags.tag_id = tags.id
       ${whereClause}
       GROUP BY blogs.id
       ORDER BY blogs.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [countResult] = await pool.execute(
      `SELECT COUNT(DISTINCT blogs.id) as total FROM blogs ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    return NextResponse.json({
      blogs: rows,
      metadata: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blogs' },
      { status: 500 }
    );
  }
}

// POST - Create new blog
export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user?.role === 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    
    // Validation
    if (!data.title || !data.content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const slug = generateSlug(data.title);
      
      // Check if slug already exists
      const [existingSlug] = await connection.execute(
        'SELECT id FROM blogs WHERE slug = ?',
        [slug]
      );
      
      if (existingSlug.length > 0) {
        return NextResponse.json(
          { error: 'A blog with this title already exists' },
          { status: 409 }
        );
      }

      // Insert blog
      const [blogResult] = await connection.execute(
        `INSERT INTO blogs (title, content, slug, image, published, author_id) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.title, 
          data.content, 
          slug, 
          data.image || null,
          data.published || false,
          session.user.id || 1
        ]
      );
      const blogId = blogResult.insertId;

      // Handle tags
      if (data.tags && Array.isArray(data.tags)) {
        for (const tagName of data.tags) {
          if (tagName.trim()) {
            // Insert or get tag
            await connection.execute(
              'INSERT IGNORE INTO tags (name) VALUES (?)',
              [tagName.trim()]
            );
            
            const [tagRow] = await connection.execute(
              'SELECT id FROM tags WHERE name = ?',
              [tagName.trim()]
            );
            const tagId = tagRow[0].id;

            // Link blog and tag
            await connection.execute(
              'INSERT INTO blog_tags (blog_id, tag_id) VALUES (?, ?)',
              [blogId, tagId]
            );
          }
        }
      }

      await connection.commit();
      
      // Fetch the created blog with tags
      const [newBlog] = await pool.execute(
        `SELECT blogs.*, GROUP_CONCAT(tags.name) as tags
         FROM blogs 
         LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
         LEFT JOIN tags ON blog_tags.tag_id = tags.id
         WHERE blogs.id = ?
         GROUP BY blogs.id`,
        [blogId]
      );

      return NextResponse.json(newBlog[0], { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error creating blog:', error);
    return NextResponse.json(
      { error: 'Failed to create blog' },
      { status: 500 }
    );
  }
}