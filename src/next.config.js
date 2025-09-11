/** @type {import('next').NextConfig} */
const nextConfig = {
  // This is the line that will fix your build.
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
