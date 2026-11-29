/** @type {import('next').NextConfig} */
const backend = process.env.https://car-dealer-webiste-software-engineering.onrender.com;

module.exports = {
  reactStrictMode: true,
  async rewrites() {
    if (!backend) return [];
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/uploads/:path*', destination: `${backend}/uploads/:path*` },
    ];
  },
};
