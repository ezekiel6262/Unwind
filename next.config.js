module.exports = {
  devIndicators: false,
  experimental: { cpus: 2 },
  async redirects() {
    return [{ source: "/index", destination: "/markets", permanent: false }];
  },
};
