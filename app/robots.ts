import type { MetadataRoute } from "next";

/**
 * Everything except the sign-in, sign-up and policy pages sits behind a login,
 * so there is nothing for a crawler to index there; keep it away from the API
 * and the token-bearing reset page.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/login", "/signup", "/privacy", "/terms"],
      disallow: ["/api/", "/reset-password"],
    },
  };
}
