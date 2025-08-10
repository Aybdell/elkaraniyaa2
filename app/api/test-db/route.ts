import { pool } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    // Test database connection
    console.log('Testing database connection...');
    const [rows]: any = await pool.execute('SELECT * FROM admins');
    console.log('Found admins:', rows);

    // Test password verification
    const testPassword = 'admin123';
    const hashedPassword = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAQH1rXmSvZK2';
    
    console.log('Testing password verification...');
    const isValid = await bcrypt.compare(testPassword, hashedPassword);
    console.log('Password verification result:', isValid);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Database connection successful',
      admins: rows,
      passwordValid: isValid
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Database test error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
