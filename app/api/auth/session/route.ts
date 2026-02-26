import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ user: null });
    }

    
    const customSession = session as any;

    return NextResponse.json({ 
      user: {
        id: customSession.providerId || session.user.email || 'unknown',
        name: session.user.name || '',
        email: session.user.email || '',
        avatar: session.user.image || '',
        provider: customSession.provider || 'github'
      }
    });
  } catch (error) {
    console.error('Session error:', error);
    return NextResponse.json({ user: null });
  }
}
