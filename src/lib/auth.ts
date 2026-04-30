import NextAuth, { NextAuthConfig, DefaultSession } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from '../server/db';
import User from '@/server/models/User';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'customer' | 'owner';
      authProvider: 'google' | 'credentials';
    } & DefaultSession['user'];
  }

  interface User {
    id?: string;
    role?: 'customer' | 'owner';
    authProvider?: 'google' | 'credentials';
  }
}

import 'next-auth/jwt';

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'customer' | 'owner';
    authProvider?: 'google' | 'credentials';
  }
}

export const authConfig: NextAuthConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please enter an email and password');
        }

        await connectDB();

        const user = await User.findOne({ email: credentials.email }).select('+password');

        if (!user || user.authProvider === 'google' || !user.password) {
          throw new Error('Invalid email or password');
        }

        const isMatch = await user.comparePassword(credentials.password as string);

        if (!isMatch) {
          throw new Error('Invalid email or password');
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          authProvider: user.authProvider,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        await connectDB();
        const existingUser = await User.findOne({ email: profile?.email as string });
        if (!existingUser) {
          await User.create({
            name: profile?.name || 'Google User',
            email: profile?.email as string,
            image: profile?.picture,
            role: 'customer',
            authProvider: 'google',
            googleId: profile?.sub as string,
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.authProvider = user.authProvider;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.role = token.role as 'customer' | 'owner';
        session.user.authProvider = token.authProvider as 'google' | 'credentials';
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
