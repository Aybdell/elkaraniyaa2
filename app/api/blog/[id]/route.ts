// app/api/blog/[id]/route.ts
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

// GET - Fetch single blog by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const blogId = parseInt(params.id);
    
    if (isNaN(blogId)) {
      return NextResponse.json(
        { error: 'Invalid blog ID' },
        { status: 400 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT blogs.*, GROUP_CONCAT(tags.name) as tags
       FROM blogs 
       LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
       LEFT JOIN tags ON blog_tags.tag_id = tags.id
       WHERE blogs.id = ?
       GROUP BY blogs.id`,
      [blogId]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Blog not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Error fetching blog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog' },
      { status: 500 }
    );
  }
}

// PUT - Update blog by ID
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.role === 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const blogId = parseInt(params.id);
    if (isNaN(blogId)) {
      return NextResponse.json(
        { error: 'Invalid blog ID' },
        { status: 400 }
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

      // Check if blog exists
      const [existingBlog] = await connection.execute(
        'SELECT id FROM blogs WHERE id = ?',
        [blogId]
      );

      if (existingBlog.length === 0) {
        return NextResponse.json(
          { error: 'Blog not found' },
          { status: 404 }
        );
      }

      const slug = generateSlug(data.title);
      
      // Check if slug already exists for other blogs
      const [existingSlug] = await connection.execute(
        'SELECT id FROM blogs WHERE slug = ? AND id != ?',
        [slug, blogId]
      );
      
      if (existingSlug.length > 0) {
        return NextResponse.json(
          { error: 'A blog with this title already exists' },
          { status: 409 }
        );
      }

      // Update blog
      await connection.execute(
        `UPDATE blogs 
         SET title = ?, content = ?, slug = ?, image = ?, published = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          data.title,
          data.content,
          slug,
          data.image || null,
          data.published || false,
          blogId
        ]
      );

      // Remove existing tags
      await connection.execute(
        'DELETE FROM blog_tags WHERE blog_id = ?',
        [blogId]
      );

      // Handle new tags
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
      
      // Fetch the updated blog with tags
      const [updatedBlog] = await pool.execute(
        `SELECT blogs.*, GROUP_CONCAT(tags.name) as tags
         FROM blogs 
         LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
         LEFT JOIN tags ON blog_tags.tag_id = tags.id
         WHERE blogs.id = ?
         GROUP BY blogs.id`,
        [blogId]
      );

      return NextResponse.json(updatedBlog[0]);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error updating blog:', error);
    return NextResponse.json(
      { error: 'Failed to update blog' },
      { status: 500 }
    );
  }
}

// DELETE - Delete blog by ID
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.role === 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const blogId = parseInt(params.id);
    if (isNaN(blogId)) {
      return NextResponse.json(
        { error: 'Invalid blog ID' },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Check if blog exists
      const [existingBlog] = await connection.execute(
        'SELECT id FROM blogs WHERE id = ?',
        [blogId]
      );

      if (existingBlog.length === 0) {
        return NextResponse.json(
          { error: 'Blog not found' },
          { status: 404 }
        );
      }

      // Delete blog (blog_tags will be deleted automatically due to CASCADE)
      await connection.execute(
        'DELETE FROM blogs WHERE id = ?',
        [blogId]
      );

      await connection.commit();
      
      return NextResponse.json(
        { message: 'Blog deleted successfully' },
        { status: 200 }
      );
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting blog:', error);
    return NextResponse.json(
      { error: 'Failed to delete blog' },
      { status: 500 }
    );
  }
}

// PATCH - Update blog status (published/unpublished)
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.role === 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const blogId = parseInt(params.id);
    if (isNaN(blogId)) {
      return NextResponse.json(
        { error: 'Invalid blog ID' },
        { status: 400 }
      );
    }

    const data = await request.json();
    
    if (typeof data.published !== 'boolean') {
      return NextResponse.json(
        { error: 'Published status is required' },
        { status: 400 }
      );
    }

    // Check if blog exists
    const [existingBlog] = await pool.execute(
      'SELECT id FROM blogs WHERE id = ?',
      [blogId]
    );

    if (existingBlog.length === 0) {
      return NextResponse.json(
        { error: 'Blog not found' },
        { status: 404 }
      );
    }

    // Update published status
    await pool.execute(
      'UPDATE blogs SET published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [data.published, blogId]
    );

    return NextResponse.json(
      { message: `Blog ${data.published ? 'published' : 'unpublished'} successfully` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating blog status:', error);
    return NextResponse.json(
      { error: 'Failed to update blog status' },
      { status: 500 }
    );
  }
}
