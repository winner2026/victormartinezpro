import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/infrastructure/db/client';
import { resolveEffectiveUserPlan } from '@/lib/usage/checkUsage';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json({
        id: 'guest',
        email: 'invitado@oratoriaefectiva.in',
        name: 'Invitado',
        plan: 'FREE',
        role: 'student',
        credits: 0
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        credits: true,
        role: true,
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const effectivePlan = await resolveEffectiveUserPlan(user.id).catch(() => user.plan);

    return NextResponse.json({
      ...user,
      plan: effectivePlan,
    });
    
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
