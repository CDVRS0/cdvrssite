import type { Metadata } from "next";
import JsonLd from "./components/JsonLd";
import { siteUrl, artistId, artistProfiles, homeTitle, homeDescription } from "./data/site";
import ConversionTracking from "./components/ConversionTracking";
import Footer from "./components/Footer";
import CookieConsent from "./components/CookieConsent";
import Providers from "./providers";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./artist.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      {
        url: "/World/Studio/CDV%20LOGO.png",
        type: "image/png",
        sizes: "192x192",
      },
    ],
    apple: [
      {
        url: "/World/Studio/CDV%20LOGO.png",
        type: "image/png",
        sizes: "192x192",
      },
    ],
  },
  title: {
    default: homeTitle,
    template: "%s | CDVRS",
  },
  description: homeDescription,
  applicationName: "CDVRS",
  keywords: [
    "CDVRS",
    "CDVRSWRLD",
    "music producer",
    "UK artist",
    "No Pressure music",
    "CDVRS Sports",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: homeTitle,
    description: homeDescription,
    siteName: "CDVRS",
    images: [{ url: "/covers/ME.PNG", alt: "CDVRS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/covers/ME.PNG"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Cameron Dankwa",
    alternateName: "CDVRS",
    "@id": artistId,
    url: siteUrl,
    jobTitle: "Recording Artist, Producer and Mixing/Mastering Engineer",
    description: "UK-based recording artist, producer and audio engineer. COO at Grind & Ghost.",
    worksFor: { "@type": "Organization", name: "Grind & Ghost", url: "https://www.grindandghost.com" },
    image: `${siteUrl}/covers/ME.PNG`,
    sameAs: [
      "https://muso.ai/profile/08f30171-fa42-4684-9274-b4023eeb2deb",
      "https://muso.ai/profile/0557c41a-f5c3-493b-8fab-a0550d772f38",
      ...artistProfiles.map(profile => profile.url),
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <JsonLd data={structuredData} />
        <Providers>{children}<Footer /></Providers>
        <Analytics />
        <ConversionTracking />
        <CookieConsent />
      </body>
    </html>
  );
}
