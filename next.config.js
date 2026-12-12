module.exports = {
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: "/download/unwind.mp4",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="Unwind.mp4"',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [{ source: "/download/unwind.mp4", destination: "/unwind.mp4" }];
  },
  async redirects() {
    // Keep both API origins usable for clients that reject redirects.
    const pages = [
      "/",
      "/app/:path*",
      "/markets/:path*",
      "/method",
      "/demo",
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
