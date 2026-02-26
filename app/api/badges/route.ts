import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    
    const userBadges = {
      earned: [
        {
          id: 1,
          name: "First Contribution",
          description: "Made your first open source contribution",
          icon: "🎉",
          earnedAt: "2024-01-10T12:00:00Z",
          rarity: "common"
        },
        {
          id: 2,
          name: "Issue Hunter",
          description: "Closed 5 issues",
          icon: "🏹",
          earnedAt: "2024-01-12T15:30:00Z",
          rarity: "uncommon"
        },
        {
          id: 3,
          name: "Code Reviewer",
          description: "Reviewed 10 pull requests",
          icon: "👀",
          earnedAt: "2024-01-14T09:15:00Z",
          rarity: "rare"
        }
      ],
      available: [
        {
          id: 4,
          name: "Streak Master",
          description: "Maintain a 30-day contribution streak",
          icon: "🔥",
          requirement: "30 day streak",
          progress: 12,
          target: 30,
          rarity: "epic"
        },
        {
          id: 5,
          name: "Community Helper",
          description: "Help 50 other contributors",
          icon: "🤝",
          requirement: "50 helped contributors",
          progress: 23,
          target: 50,
          rarity: "rare"
        }
      ],
      points: 1250,
      level: 5,
      nextLevelPoints: 1500
    };

    return NextResponse.json(userBadges);
  } catch (error) {
    console.error('Error fetching badges:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
