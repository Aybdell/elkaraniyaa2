import bcrypt from 'bcryptjs';

export async function GET() {
  const testPassword = 'admin123';
  const storedHash = '$2a$12$aqEKD9pHiwy6PS.1pnhO0ePX2nFfJYfpCbNQlX/ogw1cGa8QyVKpG';
  
  // Generate a new hash
  const newHash = await bcrypt.hash(testPassword, 12);
  
  // Test verification
  const isValidStored = await bcrypt.compare(testPassword, storedHash);
  const isValidNew = await bcrypt.compare(testPassword, newHash);
  
  return new Response(JSON.stringify({
    testPassword,
    storedHash,
    newHash,
    isValidStored,
    isValidNew,
    sql: `UPDATE admins SET password = '${newHash}' WHERE username = 'admin';`
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
