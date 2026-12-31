import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.js");

export default withNextIntl({
  poweredByHeader: false,
  // Hides the black circle in the corner during development. Errors still show
  devIndicators: false,
  // The backend beside this folder has its own package-lock.json
  turbopack: { root: import.meta.dirname },
  // Needed by forbidden() in src/lib/session.js, the "No permission" page
  experimental: { authInterrupts: true },
  redirects: async () => [
    {
      source: "/account",
      destination: "/account/profile",
      permanent: false,
    },
    {
      source: "/dashboard/account",
      destination: "/dashboard/account/profile",
      permanent: false,
    },
  ],
});
