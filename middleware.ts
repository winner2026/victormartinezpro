import { NextRequest, NextResponse } from 'next/server';
import { processVisitorIdentityMiddleware } from '@/lib/auth/visitorIdentity';

// --- 1. Lista blanca estricta para app.victormartinezpro.com (VOZ EFECTIVA SaaS) ---
const APP_EXACT_PAGES = new Set([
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

const APP_PREFIX_PAGES = ['/starter', '/auth', '/admin'];

const APP_EXACT_APIS = new Set([
  '/api/analysis',
  '/api/onboarding',
  '/api/my-sessions',
  '/api/session-comparison',
  '/api/users/me',
  '/api/events',
  '/api/newsletter',
]);

const APP_PREFIX_APIS = [
  '/api/auth',
  '/api/starter',
  '/api/sessions',
  '/api/stats',
  '/api/admin',
  '/api/webhooks',
];

// --- 2. Lista blanca para victormartinezpro.com / www.victormartinezpro.com (Marca y Cursos) ---
const BRAND_EXACT_PAGES = new Set([
  '/',
  '/libros',
  '/productos',
  '/sin_miedo_a_hablar',
  '/negociacion-y-persuasion',
  '/protocolo-de-respuestas-inteligentes',
  '/protocolo-preguntas-inteligentes',
  '/gracias',
  '/regalos',
  '/waitlist',
  '/terminos',
  '/privacidad',
  '/reembolsos',
  '/admin-login',
]);

const BRAND_PREFIX_PAGES = ['/courses', '/go', '/admin'];

const BRAND_EXACT_APIS = new Set([
  '/api/events',
  '/api/newsletter',
  '/api/regalos',
  '/api/waitlist',
]);

const BRAND_PREFIX_APIS = ['/api/admin', '/api/webhooks', '/api/stats'];

function matchesDelimitedPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAllowedForAppHost(pathname: string): boolean {
  if (pathname.startsWith('/api/')) {
    return (
      APP_EXACT_APIS.has(pathname) ||
      matchesDelimitedPrefix(pathname, APP_PREFIX_APIS)
    );
  }
  return (
    APP_EXACT_PAGES.has(pathname) ||
    matchesDelimitedPrefix(pathname, APP_PREFIX_PAGES)
  );
}

function isAllowedForBrandHost(pathname: string): boolean {
  if (pathname.startsWith('/api/')) {
    return (
      BRAND_EXACT_APIS.has(pathname) ||
      matchesDelimitedPrefix(pathname, BRAND_PREFIX_APIS)
    );
  }
  return (
    BRAND_EXACT_PAGES.has(pathname) ||
    matchesDelimitedPrefix(pathname, BRAND_PREFIX_PAGES)
  );
}

function isBrandDomain(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(':')[0].toLowerCase();
  return hostname === 'victormartinezpro.com' || hostname === 'www.victormartinezpro.com';
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hostHeader = req.headers.get('x-forwarded-host') || req.headers.get('host');

  if (isBrandDomain(hostHeader)) {
    if (!isAllowedForBrandHost(pathname)) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      return NextResponse.rewrite(new URL('/_not-found', req.url));
    }

    if (pathname === '/') {
      return NextResponse.rewrite(new URL('/home', req.url));
    }

    return NextResponse.next();
  }

  // Dominio de aplicación (app.victormartinezpro.com, previews y localhost)
  if (!isAllowedForAppHost(pathname)) {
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
