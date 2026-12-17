import { publicEnv } from "@/lib/env";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const origin = new URL(publicEnv.NEXT_PUBLIC_SITE_URL).origin;
  if (process.env.CCTC_INDEXING !== "true") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        ...[
          "/studio",
          "/compte",
          "/connexion",
          "/mot-de-passe",
          "/inscription",
          "/demande-service",
          "/faire-un-don/merci",
        ].flatMap((path) => [path, `/en${path}`]),
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
