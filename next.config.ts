import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Politique de sécurité du contenu : seules les sources réellement utilisées.
// 'unsafe-inline' pour les scripts reste nécessaire aux scripts en ligne de Next (pages statiques,
// sans nonce : un nonce rendrait chaque page dynamique). Les sources externes restent fermées.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org https://*.tile.openstreetmap.org",
  "font-src 'self' data:",
  // API publiques (communes, annuaire des mairies) et fonction portfolio (espaces d'essai)
  `connect-src 'self' https://geo.api.gouv.fr https://api-lannuaire.service-public.fr https://itrsqfuqzatqxhlorlzc.supabase.co${isDev ? " ws: http://localhost:*" : ""}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://neuraweb.fr",
  "frame-ancestors 'self' https://neuraweb.fr",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // Écrans interactifs (maquettes) : suivis mais non indexés. Seule l'accueil porte le texte à référencer.
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, follow" }];
    return [
      { source: "/:path*", headers: securityHeaders },
      ...["/r/:path*", "/c/:path*", "/h/:path*", "/n/:path*", "/demo"].map((source) => ({ source, headers: noindex })),
      // API : jamais indexée ni mise en cache
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
