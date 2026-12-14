import type { MetadataRoute } from "next";
import { featuredReleases } from "./data/releases";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.cdvrswrld.com";
  const routes = [
    "",
    "/about",
    "/music",
    "/videos",
    "/events",
    "/no-pressure",
    "/sports",
    "/contact",
    "/cdvrswrld",
    "/shop",
    "/archive",
    ...featuredReleases.map(release => `/music/${release.slug}`),
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
