import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const securityHeaders = [
  ...(process.env.CCTC_INDEXING === "true"
    ? []
    : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
  {
    key: "Content-Security-Policy",
    value:
      "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://checkout.stripe.com",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com" "https://checkout.stripe.com")',
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/about-us", destination: "/en/qui-sommes-nous", permanent: true },
      { source: "/contact-us", destination: "/en/contact", permanent: true },
      { source: "/become-a-volunteer", destination: "/en/devenir-benevole", permanent: true },
      { source: "/our-team", destination: "/qui-sommes-nous", permanent: false },
      { source: "/notre-histoire", destination: "/qui-sommes-nous/histoire", permanent: true },
      { source: "/notre-mission", destination: "/qui-sommes-nous/mission", permanent: true },
      {
        source: "/le-conseil-dadministration",
        destination: "/qui-sommes-nous/conseil-administration",
        permanent: true,
      },
      { source: "/formulaire-dadhesion", destination: "/devenir-membre/adhesion", permanent: true },
      { source: "/faqs", destination: "/faq", permanent: true },
      { source: "/donations", destination: "/faire-un-don", permanent: true },
      { source: "/donations/:slug", destination: "/faire-un-don", permanent: false },
      {
        source: "/soutien-aux-familles",
        destination: "/services#family",
        permanent: false,
      },
      {
        source: "/programmes-educatifs",
        destination: "/services#youth",
        permanent: false,
      },
      {
        source: "/initiatives-sociales-et-culturelles",
        destination: "/services#culture",
        permanent: false,
      },
      {
        source: "/accompagnement-a-lintegration-culturelle",
        destination: "/services#arrival",
        permanent: false,
      },
      {
        source: "/amelioration-des-conditions-de-vie",
        destination: "/services#wellness",
        permanent: false,
      },
      { source: "/event/:slug", destination: "/evenements", permanent: true },
      { source: "/team/:slug", destination: "/qui-sommes-nous", permanent: false },
      { source: "/project/:slug", destination: "/", permanent: true },
      { source: "/shop", destination: "/", permanent: true },
      { source: "/cart", destination: "/", permanent: true },
      { source: "/checkout", destination: "/", permanent: true },
      { source: "/my-account", destination: "/compte", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/home-ampato", destination: "/", permanent: true },
      { source: "/home-andrus", destination: "/", permanent: true },
      { source: "/home-batura", destination: "/", permanent: true },
      { source: "/gallery-masonry", destination: "/", permanent: true },
      { source: "/gallery-justified", destination: "/", permanent: true },
      { source: "/gallery-grid", destination: "/", permanent: true },
      { source: "/give-shortcodes", destination: "/faire-un-don", permanent: true },
      { source: "/donation-history-2", destination: "/compte", permanent: false },
      { source: "/our-priorites", destination: "/services", permanent: true },
      { source: "/our-priorites-details", destination: "/services", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
