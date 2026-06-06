import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/**': ['./SPCXLVred.pdf'],
    },
  },
};

export default nextConfig;
