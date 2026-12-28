/** @type {import('next').NextConfig} */
// The old $9/$29 website plans and $25 flyers are closed. Temporary redirects,
// so /pricing can come back when the new Pro plan is built.
const closedPages = [
  '/pricing', '/upgrade-offer', '/checkout', '/showcase', '/setup',
  '/premium-intake', '/premium-wizard', '/premium-success', '/success',
];

const nextConfig = {
  async redirects() {
    return closedPages.map((source) => ({ source, destination: '/estimate-maker', permanent: false }));
  },
};

export default nextConfig;
