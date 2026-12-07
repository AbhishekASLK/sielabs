import type { NextConfig } from "next";

// Sent with every page, API response and static file.
const securityHeaders = [
  // Only this site may put SieLabs pages in a frame (blocks clickjacking)
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Browsers must not guess file types (stops uploaded/served text being run as script)
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Always use HTTPS for the next year, including subdomains
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  // Don't advertise the framework in an X-Powered-By header
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
