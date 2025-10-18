/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Environment variables available to the browser
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },

  // Experimental features
  experimental: {
    serverActions: true,
  },

  // Image optimization (if needed in future)
  images: {
    domains: [],
  },
}

module.exports = nextConfig