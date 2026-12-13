import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://royal-vpn.royalmancloud.com/", changeFrequency: "monthly", priority: 1 }];
}
