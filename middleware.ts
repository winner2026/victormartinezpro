import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_EXACT_PAGES = new Set([
  '/',
  '/libros',
  '/negociacion-y-persuasion',
  '/protocolo-de-respuestas-inteligentes',
  '/protocolo-preguntas-inteligentes',
  '/sin-miedo-a-hablar',
  '/gracias',
  '/terminos',
  '/privacidad',
  '/reembolsos',
  '/contacto',
  '/admin-login',
]);

const ALLOWED_PREFIX_PAGES = ['/go/persuasion', '/admin', '/blog'];

const ALLOWED_EXACT_APIS = new Set([
  '/api/events',
  '/api/newsletter',
  '/api/send-email',
]);

const ALLOWED_PREFIX_APIS = [
  '/api/admin',
  '/api/webhooks',
  '/api/stats',
  '/api/blog',
];

function matchesDelimitedPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAllowedPath(pathname: string): boolean {
  if (pathname.startsWith('/api/')) {
    return (
      ALLOWED_EXACT_APIS.has(pathname) ||
      matchesDelimitedPrefix(pathname, ALLOWED_PREFIX_APIS)
    );
  }
  return (
    ALLOWED_EXACT_PAGES.has(pathname) ||
    matchesDelimitedPrefix(pathname, ALLOWED_PREFIX_PAGES)
  );
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!isAllowedPath(pathname)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.rewrite(new URL('/_not-found', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|apple-icon.png|icon.png|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
};
