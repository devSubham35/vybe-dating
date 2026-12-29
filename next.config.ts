export default {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
          },
        ],
      },
    ];
  },
  // Keep bookmarks to retired dashboard screens working.
  async redirects() {
    return [
      {
        source: "/filters",
        destination: "/profile#preferences",
        permanent: false,
      },
      {
        source: "/profile/edit-interests",
        destination: "/profile#edit-interests",
        permanent: false,
      },
      {
        source: "/settings/delete",
        destination: "/settings/security",
        permanent: false,
      },
      {
        source: "/settings/privacy",
        destination: "/settings/security#privacy",
        permanent: false,
      },
      {
        source: "/subscription/plans",
        destination: "/subscription#plans",
        permanent: false,
      },
      {
        source: "/settings/prefs",
        destination: "/profile#preferences",
        permanent: false,
      },
      {
        source: "/settings/logout",
        destination: "/settings",
        permanent: false,
      },
    ];
  },
};
