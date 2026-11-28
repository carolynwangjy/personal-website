import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['katex'],
  async redirects() {
    return [
      // the writing hobby page; individual /writing/<slug> posts still resolve
      { source: '/writing', destination: '/hobbies/writing', permanent: true },
    ]
  },
}

export default nextConfig
