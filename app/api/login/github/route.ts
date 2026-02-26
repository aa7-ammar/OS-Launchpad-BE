import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  
  const state = crypto.randomBytes(32).toString('hex');
  
  
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: 'http://localhost:3000/api/auth/callback/github',
    scope: 'read:user user:email',
    state: state,
    response_type: 'code',
    prompt: 'select_account', 
    access_type: 'offline'     
  });
  
  const githubAuthUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
  
  console.log('Direct GitHub redirect with account selection:', githubAuthUrl);
  
  return NextResponse.redirect(githubAuthUrl);
}
