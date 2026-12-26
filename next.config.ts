import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        // Order links contain a secret token, so never pass full addresses to other sites.
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    },
  ],
};

export default config;
