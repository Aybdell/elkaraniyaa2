import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      // Allow access to login page without authentication
      if (req.nextUrl.pathname === '/admin/login') {
        return true;
      }
      // Require admin role for other admin routes
      return token?.role === 'admin';
    }
  }
});

export const config = {
  matcher: ['/admin/:path*']
};
