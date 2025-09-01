import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import prisma from "./prisma";

export const authOptions: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const user = await prisma.user.findUnique({
          where: { email: credentials?.email },
        });

        if (user && credentials?.password === "password") {
          // ✅ quick check (use bcrypt in real apps!)
          return user;
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        const u = await prisma.user.findUnique({
          where: { email: session.user.email! },
        });
        (session as any).userId = u?.id;
        (session as any).role = u?.role || "READONLY";
        (session as any).workspaceId = u?.workspaceId || null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
  },
};
