const path = require('path');
const { version } = require('./package.json');

const isProduction = process.env.NODE_ENV === 'production';

const globalSecurityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()'
  },
  ...(isProduction
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload'
        }
      ]
    : []),
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.clarity.ms https://scripts.clarity.ms https://cdn.jsdelivr.net https://pagead2.googlesyndication.com https://www.googletagmanager.com https://www.google.com https://static.cloudflareinsights.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https: wss:",
      "media-src 'self' https: blob:",
      "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://www.youtube.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  }
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@strixun/otp-login'],
  // Enable OpenTelemetry instrumentation for SigNoz + Smart caching
  experimental: {
    staleTimes: {
      dynamic: 30, // 30 seconds for dynamic content
      static: 300 // 5 minutes for static content
    }
  },
  // Smart cache headers with versioning
  async redirects() {
    return [
      {
        source: '/idling-radio',
        destination: '/',
        permanent: true,
      },
      {
        source: '/idling-radio/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/posts',
        destination: '/',
        permanent: true,
      },
      {
        source: '/posts/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/my-posts',
        destination: '/',
        permanent: true,
      },
      {
        source: '/my-posts/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/t/:submissionId',
        destination: '/',
        permanent: true,
      },
      {
        source: '/test-thread',
        destination: '/',
        permanent: true,
      },
      {
        source: '/test-thread/:path*',
        destination: '/',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json; charset=utf-8'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600'
          },
          ...globalSecurityHeaders
        ]
      },
      {
        source: '/idling-radio.webmanifest',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json; charset=utf-8'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600'
          },
          ...globalSecurityHeaders
        ]
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate'
          },
          ...globalSecurityHeaders
        ]
      },
      // Uploaded images — never sniff MIME; treat as attachment-like static assets
      {
        source: '/uploads/images/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Content-Disposition',
            value: 'inline'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800'
          }
        ]
      },
      // Global security headers for all routes
      {
        source: '/:path*',
        headers: globalSecurityHeaders
      },
      // Favicon and common static files
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      // Image files
      {
        source: '/:path*.(png|jpg|jpeg|gif|svg|ico|webp)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800' // 7 days for images
          }
        ]
      },
      // OG Image API - conditional caching based on parameters
      {
        source: '/api/og-image',
        has: [
          {
            type: 'query',
            key: 'seed'
          }
        ],
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' // 1 day cache for seeded images
          },
          {
            key: 'CDN-Cache-Control',
            value: 'public, max-age=31536000' // 1 year for CDN
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      // OG Image API - no caching for random content
      {
        source: '/api/og-image',
        missing: [
          {
            type: 'query',
            key: 'seed'
          }
        ],
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate'
          },
          {
            key: 'Pragma',
            value: 'no-cache'
          },
          {
            key: 'Expires',
            value: '0'
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      // Live radio titles — never cache (SW, CDN, or browser)
      {
        source: '/api/radio/now-playing',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate'
          },
          {
            key: 'Pragma',
            value: 'no-cache'
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      // Idling SSO auth-api proxy + NextAuth — never cache (Cloudflare s-maxage breaks OTP/cookies)
      {
        source: '/api/auth-api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, private'
          },
          {
            key: 'Pragma',
            value: 'no-cache'
          },
          {
            key: 'CDN-Cache-Control',
            value: 'no-store'
          },
          {
            key: 'Cloudflare-CDN-Cache-Control',
            value: 'no-store'
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      {
        source: '/api/auth/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, private'
          },
          {
            key: 'Pragma',
            value: 'no-cache'
          },
          {
            key: 'CDN-Cache-Control',
            value: 'no-store'
          },
          {
            key: 'Cloudflare-CDN-Cache-Control',
            value: 'no-store'
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      // API routes with short cache (excluding og-image, auth, and live radio titles)
      {
        source: '/api/((?!og-image|radio/now-playing|auth-api|auth/).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=60, s-maxage=60, stale-while-revalidate=300' // 1 min cache, 5 min stale
          },
          {
            key: 'X-App-Version',
            value: version
          }
        ]
      },
      // Dynamic pages with short cache + version header
      {
        source: '/((?!_next|api|favicon).*)',
        headers: [
          {
            key: 'Cache-Control',
            value:
              'public, max-age=300, s-maxage=300, stale-while-revalidate=600' // 5 min cache, 10 min stale
          },
          {
            key: 'X-App-Version',
            value: version
          },
          {
            key: 'Vary',
            value: 'Accept-Encoding, X-App-Version'
          }
        ]
      }
    ];
  },
  // Use consistent build ID based on version only
  generateBuildId: async () => {
    // Use version for consistent build IDs across rebuilds
    return `${version.replace(/\./g, '-')}`;
  },
  webpack: (config, { webpack, dev }) => {
    // In production builds, exclude dev tools entirely
    if (!dev) {
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^.*\/dev-tools\/.*$/,
          contextRegExp: /src\/app\/components/
        })
      );
    }
    config.plugins.push(
      new webpack.ProvidePlugin({
        Buffer: ['buffer', 'Buffer']
      })
    );
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/node:/, (resource) => {
        resource.request = resource.request.replace(/^node:/, '');
      })
    );
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /^pg-native$|^cloudflare:sockets$/
      })
    );

    // Only add fallbacks for specific modules that need them
    config.resolve.fallback = {
      fs: false,
      path: false,
      dns: false,
      net: false,
      'pg-native': false,
      crypto: false,
      tls: false,
      buffer: require.resolve('buffer/'),
      stream: require.resolve('stream-browserify')
    };

    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp:
          /^@opentelemetry\/winston-transport$|^@opentelemetry\/shim-opencensus$/
      })
    );

    return config;
  }
};

module.exports = nextConfig;
