/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Old address that people still land on.
      { source: "/start-project", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
