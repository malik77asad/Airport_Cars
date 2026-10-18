import type { MetadataRoute } from "next";

import { areaPath, areas } from "@/config/content";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = [
    "/",
    ...siteConfig.nav.map(({ href }) => href),
    ...areas.map((area) => areaPath(area.slug)),
    ...siteConfig.legalLinks.map(({ href }) => href),
  ];

  return paths.map((path) => ({ url: `${siteConfig.siteUrl}${path}`, lastModified }));
}
