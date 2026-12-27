import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@campus/types', '@campus/shared', '@campus/validation', '@campus/ui'],
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
