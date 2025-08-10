import bcrypt from 'bcryptjs';

export async function GET() {
  const password = 'admin123';
  const hashedPassword = await bcrypt.hash(password, 12);
  
  return new Response(JSON.stringify({ 
    hashedPassword,
    sql: `UPDATE admins SET password = '${hashedPassword}' WHERE username = 'admin';`
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
