module.exports = {
  devIndicators: false,
  experimental: { cpus: 2 },
  async redirects() {
    // Keep both API origins usable for clients that reject redirects.
    const pages = [
      "/",
      "/app/:path*",
      "/markets/:path*",
      "/method",
      "/r",
      "/index",
    ];
    return [
      ...pages.map((source) => ({
        source,
        has: [{ type: "host", value: "unwind-ten[.]vercel[.]app" }],
        destination: "https://unwind.scionhub.xyz" + source,
        permanent: true,
      })),
      { source: "/app/example/:path*", destination: "/app", permanent: false },
      { source: "/index", destination: "/markets", permanent: false },
    ];
  },
};
