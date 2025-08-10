// app/api/blog/tags/route.ts
import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getServerSession } from 'next-auth/next';

// GET - Fetch all tags
export async function GET() {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM tags ORDER BY name ASC'
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}

// POST - Create new tag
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
    
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      return NextResponse.json(
        { error: 'Tag name is required' },
        { status: 400 }
      );
    }

    const tagName = data.name.trim();

    // Check if tag already exists
    const [existingTag] = await pool.execute(
      'SELECT id FROM tags WHERE name = ?',
      [tagName]
    );

    if (existingTag.length > 0) {
      return NextResponse.json(
        { error: 'Tag already exists' },
        { status: 409 }
      );
    }

    // Insert new tag
    const [result] = await pool.execute(
      'INSERT INTO tags (name) VALUES (?)',
      [tagName]
    );

    const newTag = {
      id: result.insertId,
      name: tagName
    };

    return NextResponse.json(newTag, { status: 201 });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json(
      { error: 'Failed to create tag' },
      { status: 500 }
    );
  }
}
