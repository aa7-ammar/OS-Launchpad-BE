import NextAuth from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import GitLabProvider from 'next-auth/providers/gitlab';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      checks: [], 
    }),
    GitLabProvider({
      clientId: process.env.GITLAB_CLIENT_ID!,
      clientSecret: process.env.GITLAB_CLIENT_SECRET!,
      checks: [], 
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        (token as any).accessToken = account.access_token;
        (token as any).provider = account.provider;
        (token as any).providerId = profile?.id?.toString();
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).accessToken = (token as any).accessToken;
      (session as any).provider = (token as any).provider;
      (session as any).providerId = (token as any).providerId;
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Always redirect back to frontend after login
      return 'http://localhost:8080/dashboard';
    },
  },
  trustHost: true,
});
