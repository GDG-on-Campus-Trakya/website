import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Output standalone for Docker/Vercel optimization
  output: 'standalone',

  // Compiler optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn']
    } : false,
  },

  // Performance optimizations
  poweredByHeader: false,
  compress: true,

  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['lucide-react'],
    scrollRestoration: true,
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
  
  // Logging - Disable in production to reduce noise
  logging: {
    fetches: {
      fullUrl: false,
    },
  },
  
  env: {
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  },
  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 828, 1080, 1200],
    imageSizes: [64, 128, 256, 384],
    // Firebase Storage answers with max-age=0, so this decides how long an optimized copy is
    // kept: 60 s meant re-encoding the same image every minute. Uploads get new URLs.
    minimumCacheTTL: 2678400, // 31 days
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    unoptimized: false, // Vercel'de image optimization aktif
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
        port: "",
        pathname: "/**",
      },
      // Older events link their posters here; some are several megabytes.
      {
        protocol: "https",
        hostname: "i.ibb.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseapp.com/__/auth/:path*`,
      },
    ];
  },
  async headers() {
    // Long-lived caching only in production. Dev chunks keep the same URL between
    // edits, so a one-year immutable header makes the browser keep running old code.
    const longCache =
      process.env.NODE_ENV === "production"
        ? [
          // Font dosyaları - 1 yıl cache
          {
            source: "/_next/static/media/:path*.woff2",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, s-maxage=31536000, immutable",
              },
            ],
          },
          {
            source: "/_next/static/media/:path*.woff",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, s-maxage=31536000, immutable",
              },
            ],
          },
          // Tüm statik medya - 1 yıl cache
          {
            source: "/_next/static/:path*",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, s-maxage=31536000, immutable",
              },
            ],
          },
          // Public klasöründeki görseller - 1 yıl cache
          {
            source: "/:all*.{png,jpg,jpeg,gif,webp,avif,svg,ico}",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, s-maxage=31536000, immutable",
              },
            ],
          },
          // Next.js optimized images - 1 yıl cache
          {
            source: "/_next/image",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, s-maxage=31536000, immutable",
              },
            ],
          },
        ]
        : [];

    return [
      ...longCache,
      // Only the standalone, read-only quiz player may be framed by publishers.
      // Keep the two matchers disjoint so browsers never receive competing policies.
      {
        source: "/:path((?!embed/(?:tr|en)/[a-z0-9-]+/?$).*)",
        headers: [
          // Content Security Policy
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' vitals.vercel-insights.com va.vercel-scripts.com *.googleapis.com *.firebaseapp.com *.firebasedatabase.app *.cloudfunctions.net apis.google.com accounts.google.com",
              "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
              "font-src 'self' data: blob:",
              "img-src 'self' data: blob: *.googleapis.com *.googleusercontent.com firebasestorage.googleapis.com storage.googleapis.com pbs.twimg.com *.twimg.com i.ibb.co ibb.co",
              "connect-src 'self' *.googleapis.com *.firebaseapp.com *.firebasedatabase.app *.cloudfunctions.net accounts.google.com vitals.vercel-insights.com va.vercel-scripts.com wss: https:",
              "frame-src 'self' *.firebaseapp.com *.firebasedatabase.app *.cloudfunctions.net *.googleapis.com accounts.google.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' *.firebaseapp.com *.googleapis.com",
              "frame-ancestors 'self' *.firebaseapp.com *.googleapis.com accounts.google.com",
              "upgrade-insecure-requests",
            ].join("; "),
          },
          // Prevent clickjacking
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
      {
        source: "/embed/:locale(tr|en)/:slug([a-z0-9-]+)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data:",
              "object-src 'none'",
              "base-uri 'none'",
              "form-action 'none'",
              "frame-src 'none'",
              "frame-ancestors 'self' https:" + (process.env.NODE_ENV === "development" ? " http://localhost:* http://127.0.0.1:*" : ""),
            ].join("; "),
          },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          // Prevent MIME sniffing
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          // Control referrer information
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // XSS Protection (legacy, for older browsers)
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          // Force HTTPS (only in production)
          ...(process.env.NODE_ENV === "production"
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains; preload",
                },
              ]
            : []),
          // Control browser features
          {
            key: "Permissions-Policy",
            value: [
              "camera=(self)",
              "microphone=()",
              "geolocation=()",
              "interest-cohort=()",
              "payment=()",
              "usb=()",
              "bluetooth=()",
              "fullscreen=(self)",
            ].join(", "),
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
