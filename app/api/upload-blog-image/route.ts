import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';

export const maxSize = 5 * 1024 * 1024; // 5MB
const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }

  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
  }

  if (file.size > maxSize) {
    return NextResponse.json({ error: 'File too large (max 5MB)' }, { status: 400 });
  }

  const ext = file.name.split('.').pop();
  const fileName = `blog-${Date.now()}-${Math.random().toString(36).substr(2, 6)}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'images', 'blogs');
  const filePath = path.join(uploadDir, fileName);
  const publicPath = `/images/blogs/${fileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await writeFile(filePath, buffer);

  return NextResponse.json({ path: publicPath });
}