import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['katex'],
  async redirects() {
    return [
      // the writing hobby page; individual /writing/<slug> posts still resolve
      { source: '/writing', destination: '/hobbies/writing', permanent: true },
      // fiction moved to its own site; old /fiction/<slug> posts still resolve here.
      // not permanent, so browsers don't cache it while the new site settles
      { source: '/fiction', destination: 'https://fiction.carolynwang.me', permanent: false },
    ]
  },
}

export default nextConfig
