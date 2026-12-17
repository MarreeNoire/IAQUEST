import type { Metadata } from "next";
import "@fontsource/archivo/400.css";
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/900.css";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/700.css";
import "./globals.css";
import "./refoundation.css";
import "./certifications.css";
import "./lesson.css";
import { site } from "@/config/site";
import { ToastHost } from "@/components/ToastHost";

export const metadata: Metadata = {
  title: `${site.name} — le royaume des prompts`,
  description: site.description,
  openGraph: { title: `${site.name} — le royaume des prompts`, description: site.description, locale: "fr_FR", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<ToastHost /></body></html>;
}
