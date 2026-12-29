import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/services.html", destination: "/advisory-services", permanent: true },
      { source: "/projects.html", destination: "/case-studies", permanent: true },
      { source: "/gallery.html", destination: "/field-results", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
