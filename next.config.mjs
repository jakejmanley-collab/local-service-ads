/** @type {import('next').NextConfig} */
// The old $9/$29 website plans and $25 flyers are closed.
const closedPages = [
  '/upgrade-offer', '/checkout', '/showcase', '/setup',
  '/premium-intake', '/premium-wizard', '/premium-success', '/success',
];

const nextConfig = {
  async redirects() {
    return [
      ...closedPages.map((source) => ({ source, destination: '/estimate-maker', permanent: false })),
      { source: '/pricing', destination: '/pro', permanent: false },
      { source: '/login', destination: '/account', permanent: false },
    ];
  },
};

export default nextConfig;
