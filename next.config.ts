export default {
  devIndicators: false,
  poweredByHeader: false,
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
