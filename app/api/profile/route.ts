import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Mock user profile data
    const userProfile = {
      id: (session as any).providerId || session.user.email,
      name: session.user.name,
      email: session.user.email,
      avatar: session.user.image,
      bio: "Full-stack developer passionate about open source",
      location: "San Francisco, CA",
      website: "https://johndoe.dev",
      githubUsername: "johndoe",
      skills: ["JavaScript", "TypeScript", "React", "Node.js", "Python"],
      interests: ["Web Development", "Mobile Apps", "DevOps", "Machine Learning"],
      learningGoals: [
        {
          id: 1,
          title: "Master React Performance Optimization",
          description: "Learn advanced React optimization techniques",
          targetDate: "2024-03-01",
          progress: 60,
          status: "in_progress"
        },
        {
          id: 2,
          title: "Contribute to 10 Open Source Projects",
          description: "Make meaningful contributions to various OSS projects",
          targetDate: "2024-06-01",
          progress: 30,
          status: "in_progress"
        }
      ],
      preferences: {
        difficulty: ["beginner", "intermediate"],
        languages: ["JavaScript", "TypeScript"],
        topics: ["frontend", "backend", "documentation"]
      }
    };

    return NextResponse.json(userProfile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profileData = await request.json();
    
    // In a real app, you'd save this to database
    console.log('Updating profile:', profileData);

    return NextResponse.json({ 
      message: 'Profile updated successfully',
      profile: profileData 
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
