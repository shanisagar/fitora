import type { Metadata, Viewport } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import { getUser } from "@/lib/auth";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Space_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Corelab | Live Fitness Classes, Every Day", template: "%s | Corelab" },
  description: "Live Zumba, HIIT, Yoga and Dance classes from home. Expert coaches, daily batches 7 AM to 8 PM, personalised workout and Indian diet plans. First month ₹19.",
  keywords: ["live fitness classes", "online zumba India", "home workout", "yoga online", "HIIT", "Indian diet plan"],
  openGraph: { title: "Corelab: Move like it's live", description: "Daily live classes with expert coaches. First month ₹19.", type: "website", siteName: "Corelab" },
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#08080c", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("fitora_theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body>
        <Nav user={user ? { name: user.name, role: user.role } : null} />
        <main>{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
