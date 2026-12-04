import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Fitora", short_name: "Fitora", description: "Live fitness classes every day", start_url: "/", display: "standalone", background_color: "#08080c", theme_color: "#d4ff3a", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
