import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { verifyPassword } from '@/lib/auth';
import { pool } from '@/lib/db';

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log('Starting authorization...');
        if (!credentials?.username || !credentials?.password) {
          throw new Error('Invalid credentials');
        }

        if (!credentials?.username || !credentials?.password) {
          console.log('Missing credentials');
          return null;
        }

        try {
          console.log('Attempting database query...');
          console.log('Username:', credentials.username);
          console.log('Password length:', credentials.password.length);

          const [rows]: any = await pool.execute(
            'SELECT * FROM admins WHERE username = ?',
            [credentials.username]
          );
          
          console.log('Database response:', rows);

          const user = rows[0];
          if (!user) {
            throw new Error('No user found');
          }

          const isValid = await verifyPassword(
            credentials.password,
            user.password
          );

          if (!isValid) {
            throw new Error('Invalid password');
          }

          return {
            id: user.id.toString(),
            name: user.username,
            email: user.email,
            role: 'admin'
          };
        } catch (error) {
          throw new Error('Authentication failed');
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (session?.user) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET
});

export { handler as GET, handler as POST };
