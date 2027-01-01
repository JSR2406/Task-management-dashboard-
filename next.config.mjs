/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep CI and local verification bounded on smaller review workers.
  experimental: { cpus: 1, webpackMemoryOptimizations: true, webpackBuildWorker: false },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
