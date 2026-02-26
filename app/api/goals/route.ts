import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

// In-memory storage for goals (in production, use a database)
const userGoals = new Map();

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session as any).providerId || session.user.email;
    const goals = userGoals.get(userId) || [
      {
        id: 1,
        title: "Complete 5 Pull Requests",
        description: "Submit and get 5 pull requests merged this month",
        category: "contributions",
        targetValue: 5,
        currentValue: 2,
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: "in_progress",
        priority: "high",
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        title: "Learn React Hooks",
        description: "Master useEffect, useState, and custom hooks",
        category: "learning",
        targetValue: 100,
        currentValue: 65,
        targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        status: "in_progress",
        priority: "medium",
        createdAt: new Date().toISOString()
      }
    ];

    return NextResponse.json({ goals });
  } catch (error) {
    console.error('Error fetching goals:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session as any).providerId || session.user.email;
    const goalData = await request.json();
    
    const newGoal = {
      id: Date.now(),
      ...goalData,
      currentValue: 0,
      status: 'in_progress',
      createdAt: new Date().toISOString()
    };

    const existingGoals = userGoals.get(userId) || [];
    userGoals.set(userId, [...existingGoals, newGoal]);

    return NextResponse.json({ goal: newGoal });
  } catch (error) {
    console.error('Error creating goal:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
