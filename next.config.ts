import type { NextConfig } from "next";

// Static hydration and next-themes need inline scripts; production excludes eval.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://connect.facebook.net https://analytics.tiktok.com${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com https://analytics.tiktok.com",
  "font-src 'self'",
  "media-src 'self' blob:",
  `connect-src 'self' https://vitals.vercel-insights.com https://www.facebook.com https://connect.facebook.net https://analytics.tiktok.com${process.env.NODE_ENV === "development" ? " ws: wss:" : ""}`,
  "frame-src https://open.spotify.com https://www.youtube-nocookie.com https://tally.so",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
  ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "Strict-Transport-Security", value: "max-age=63072000" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    ] }];
  },
};

export default nextConfig;
