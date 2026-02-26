import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Create response that will redirect to login
    const response = NextResponse.redirect('http://localhost:8080/', 302);
    
    // Clear all possible cookies
    const cookiesToClear = [
      'authjs.session-token',
      'authjs.callback-url', 
      'authjs.csrf-token',
      '__Secure-authjs.session-token',
      'next-auth.session-token',
      'next-auth.callback-url',
      'next-auth.csrf-token'
    ];
    
    // Set all cookies to expire immediately
    cookiesToClear.forEach(cookieName => {
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        httpOnly: true,
        secure: false, // Set to true in production
        sameSite: 'lax'
      });
    });
    
    console.log('Successfully cleared all authentication cookies');
    return response;
  } catch (error) {
    console.error('Signout error:', error);
    
    // Even if there's an error, redirect to login page
    const response = NextResponse.redirect('http://localhost:8080/', 302);
    return response;
  }
}

// Handle POST requests as well
export async function POST(request: NextRequest) {
  return GET(request);
}
