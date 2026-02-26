import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const userGoals = new Map();

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session as any).providerId || session.user.email;
    const goalId = parseInt(params.id);
    const updateData = await request.json();

    const goals = userGoals.get(userId) || [];
    const goalIndex = goals.findIndex((g: any) => g.id === goalId);
    
    if (goalIndex === -1) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    goals[goalIndex] = { ...goals[goalIndex], ...updateData, updatedAt: new Date().toISOString() };
    userGoals.set(userId, goals);

    return NextResponse.json({ goal: goals[goalIndex] });
  } catch (error) {
    console.error('Error updating goal:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session as any).providerId || session.user.email;
    const goalId = parseInt(params.id);

    const goals = userGoals.get(userId) || [];
    const filteredGoals = goals.filter((g: any) => g.id !== goalId);
    
    userGoals.set(userId, filteredGoals);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting goal:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
