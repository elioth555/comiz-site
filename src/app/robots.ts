import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: "https://www.comizglobal.com/sitemap.xml",
    host: "https://www.comizglobal.com",
  };
}
