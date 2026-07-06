import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['https://*.ngrok-free.dev', 'https://*.ngrok.io'],
  // v7.0: lazybible.com/@{slug} → /u/{slug} (기획서 3.3절)
  async rewrites() {
    return [
      {
        source: '/@:slug',
        destination: '/u/:slug',
      },
    ];
  },
};

export default nextConfig;
