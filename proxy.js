import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';
import { testRoute } from '@/i18n/test-routes.mjs';

const BLOCKED_BOTS = [
  'semrush',
  'ahrefs',
  'dotbot',
  'mj12bot',
  'majestic',
  'ahrefsbot',
  'serpstat',
  'petalbot',
  'baidu',
  'sogou',
  'exabot',
  'bytespider',
  'dataforseo',
  'blexbot',
  'seekport',
  'gigabot',
  'zoominfobot',
  'zgrab',
  'masscan',
  'nmap',
  'nikto',
  'sqlmap',
  'python-requests',
  'go-http-client',
  'curl',
  'wget',
  'puppeteer',
  'playwright',
  'selenium',
  'phantomjs',
  'squarespace',
  'java/',
  'apache-httpclient',
  'scrapy',
  'beautifulsoup',
  'mechanize'
];

const ALLOWED_BOTS = [
  // Traditional search engines
  'googlebot',
  'googleother',
  'google-extended',
  'bingbot',
  'duckduckbot',
  'applebot',
  'yandexbot',
  // AI search, answer engines, and live page fetchers
  'oai-searchbot',
  'chatgpt-user',
  'gptbot',
  'perplexitybot',
  'perplexity-user',
  'claudebot',
  'claude-searchbot',
  'claude-user',
  'duckassistbot',
  'mistralai-user',
  'meta-externalagent',
  'amazonbot',
  // Social preview crawlers
  'slackbot',
  'twitterbot',
  'facebookexternalhit',
  'linkedinbot',
  'whatsapp',
  'telegrambot',
  'discordbot'
];

// Pages that exist only for signed-in users or live sessions: never index them.
// Crawling is not blocked in robots.txt (except /admin), so crawlers can read this header.
const NOINDEX_PATHS =
  /^\/(?:en\/)?(?:admin|login|profile|tickets|welcome|quiz|poll|game|social\/upload)(?:\/|$)/;
const PRIVATE_NO_STORE_PATHS =
  /^\/(?:en\/)?(?:admin|profile|tickets|quiz|poll|social\/upload)(?:\/|$)/;

const handleI18nRouting = createMiddleware(routing);
// Test metadata already declares the correct alternates for each translation.
// next-intl's blanket Link header would also advertise untranslated /en/ URLs.
const handleTestRouting = createMiddleware({
  ...routing, localeDetection: false, localeCookie: false, alternateLinks: false
});

export function proxy(request) {
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
  const ip =
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip') ||
    'unknown';
  const pathname = request.nextUrl.pathname;

  const isBlockedBot = BLOCKED_BOTS.some((bot) => userAgent.includes(bot));
  const isAllowedBot = ALLOWED_BOTS.some((bot) => userAgent.includes(bot));

  if (isBlockedBot && !isAllowedBot) {
    console.log(`Blocked bot: ${userAgent} from ${ip}`);
    return new NextResponse('Access Denied', { status: 403 });
  }

  if (
    userAgent.includes('bot') &&
    !isAllowedBot &&
    !userAgent.includes('chrome') &&
    !userAgent.includes('safari') &&
    !userAgent.includes('firefox')
  ) {
    console.log(`Suspicious bot blocked: ${userAgent}`);
    return new NextResponse('Access Denied', { status: 403 });
  }

  const suspiciousPatterns = [
    '/wp-admin',
    '/wp-login',
    '/.env',
    '/.git',
    '/admin.php',
    '/xmlrpc.php',
    '/phpmyadmin',
    '/.well-known/security.txt',
    '/config.php',
    '/setup.php',
    '/.aws',
    '/backup'
  ];

  if (suspiciousPatterns.some((pattern) => pathname.includes(pattern))) {
    console.log(`Suspicious path blocked: ${pathname} from ${ip}`);
    return new NextResponse('Not Found', { status: 404 });
  }

  // Standalone players carry their own locale and must not set a language cookie.
  if (pathname.startsWith('/embed/')) return NextResponse.next();

  const route = testRoute(pathname);
  if (route === 'turkish' && pathname.startsWith('/en/')) {
    const target = request.nextUrl.clone();
    target.pathname = pathname.slice(3);
    return NextResponse.redirect(target, 308);
  }
  const response = route ? handleTestRouting(request) : handleI18nRouting(request);
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  if (NOINDEX_PATHS.test(pathname)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  if (PRIVATE_NO_STORE_PATHS.test(pathname)) {
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  }
  response.headers.set('X-Content-Type-Options', 'nosniff');

  return response;
}

export const config = {
  // Firebase auth helpers must reach the proxy rewrite without a locale prefix.
  // Metadata image routes (opengraph-image, twitter-image, apple-icon, og) and healthz bypass proxy.
  matcher: [
    '/((?!__/auth(?:/|$)|api|og(?:/|$)|healthz(?:/|$)|_next|favicon.ico|opengraph-image|twitter-image|apple-icon|.*\\..*).*)'
  ]
};
