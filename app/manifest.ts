import type { MetadataRoute } from "next";

// Lets people add the site to a phone's home screen and open it like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Royal-VPN",
    short_name: "Royal-VPN",
    description: "Manage your Royal-VPN account and plan.",
    start_url: "/",
    display: "standalone",
    background_color: "#030712",
    theme_color: "#030712",
    icons: [
      { src: "/logo.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
