import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Corelab", short_name: "Corelab", description: "Live fitness classes every day", start_url: "/", display: "standalone", background_color: "#08080c", theme_color: "#d4ff3a", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
