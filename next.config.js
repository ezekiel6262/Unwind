module.exports = {
  devIndicators: false,
  experimental: { cpus: 2 },
  async redirects() {
    return [
      { source: "/app/example/:path*", destination: "/app", permanent: false },
      { source: "/index", destination: "/markets", permanent: false },
    ];
  },
};
