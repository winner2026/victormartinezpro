import { NextRequest, NextResponse } from 'next/server';
import { processVisitorIdentityMiddleware } from '@/lib/auth/visitorIdentity';

// Lista blanca estricta para aislar VOZ EFECTIVA en app.victormartinezpro.com
const EXACT_ALLOWED_PAGES = new Set([
  '/',
  '/voz_efectiva',
  '/onboarding',
  '/my-sessions',
  '/history',
  '/terminos',
  '/privacidad',
  '/reembolsos',
  '/sin_miedo_a_hablar',
  '/admin-login',
]);

const PREFIX_ALLOWED_PAGES = ['/starter', '/auth', '/admin'];

const EXACT_ALLOWED_APIS = new Set([
  '/api/analysis',
  '/api/onboarding',
  '/api/my-sessions',
  '/api/session-comparison',
  '/api/users/me',
  '/api/events',
  '/api/newsletter',
]);

const PREFIX_ALLOWED_APIS = [
  '/api/auth',
  '/api/starter',
  '/api/sessions',
  '/api/stats',
  '/api/admin',
  '/api/webhooks',
];

function matchesDelimitedPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAllowedRoute(pathname: string): boolean {
  if (pathname.startsWith('/api/')) {
    return (
      EXACT_ALLOWED_APIS.has(pathname) ||
      matchesDelimitedPrefix(pathname, PREFIX_ALLOWED_APIS)
    );
  }

  return (
    EXACT_ALLOWED_PAGES.has(pathname) ||
    matchesDelimitedPrefix(pathname, PREFIX_ALLOWED_PAGES)
  );
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!isAllowedRoute(pathname)) {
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
     * Intercepta todas las rutas excepto recursos estáticos, fuentes, imágenes, manifest y Next.js internos
     */
    '/((?!_next/static|_next/image|favicon.ico|apple-icon.png|icon.png|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
};
