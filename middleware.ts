import { NextRequest, NextResponse } from 'next/server';
import { processVisitorIdentityMiddleware } from '@/lib/auth/visitorIdentity';

// Bloqueo total de acceso público a entrenamiento vocal, diagnóstico, prácticas y APIs asociadas
const BLOCKED_VOICE_AND_TRAINING_ROUTES = [
  '/voz_efectiva',
  '/onboarding',
  '/results',
  '/plan-30-dias',
  '/gym',
  '/vocalgym',
  '/calibration',
  '/listen',
  '/practice',
  '/warmup',
  '/history',
  '/my-sessions',
  '/sos',
  '/profile',
  '/courses',
  '/referrals',
  '/regalos',
  '/api/analysis',
  '/api/onboarding',
  '/api/training',
  '/api/voice',
  '/api/coaching',
  '/api/sessions',
  '/api/my-sessions',
  '/api/session-comparison',
  '/api/usage',
  '/api/regalos',
  '/api/debug',
];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    BLOCKED_VOICE_AND_TRAINING_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.rewrite(new URL('/_not-found', req.url));
  }

  const { response } = processVisitorIdentityMiddleware(req);
  return response;
}

export const config = {
  matcher: [
    /*
     * Intercepta todas las rutas excepto recursos estáticos e imágenes
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
