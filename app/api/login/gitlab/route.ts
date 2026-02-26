import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  // Create a state for CSRF protection
  const state = crypto.randomBytes(32).toString('hex');
  
  // Build GitLab OAuth URL
  const params = new URLSearchParams({
    client_id: process.env.GITLAB_CLIENT_ID!,
    redirect_uri: 'http://localhost:3000/api/auth/callback/gitlab',
    scope: 'read_user',
    state: state,
    response_type: 'code'
  });
  
  const gitlabAuthUrl = `https://gitlab.com/oauth/authorize?${params.toString()}`;
  
  console.log('Direct GitLab redirect:', gitlabAuthUrl);
  
  return NextResponse.redirect(gitlabAuthUrl);
}
