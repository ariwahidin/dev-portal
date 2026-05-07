/**
 * Edge-safe NextAuth config — hanya untuk middleware.
 * TIDAK boleh import db, fs, atau modul Node.js apapun.
 * JWT verification cukup pakai AUTH_SECRET saja.
 */
import NextAuth from 'next-auth'

export const { auth } = NextAuth({
  providers: [], // tidak perlu provider di edge, hanya verify JWT
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as any).role
      return token
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).role = token.role
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: { strategy: 'jwt' },
})
