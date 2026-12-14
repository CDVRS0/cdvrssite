import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "CDVRS Music | Releases, Videos & Credits" },
  description:
    "Explore CDVRS releases, No Pressure collaborations and production, mixing and mastering credits. Listen to SOUTHBOUND and browse the discography.",
  alternates: { canonical: "/music" },
  openGraph: {
    title: "CDVRS Music | Releases, Videos & Credits",
    type: "website",
    siteName: "CDVRS",
    description:
      "Listen to releases and discover the evolving sound of CDVRS, a UK-based artist and producer.",
    url: "/music",
    images: [{ url: "/covers/Southbound.png", alt: "CDVRS Southbound EP" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CDVRS Music | Releases, Videos & Credits",
    description: "Listen to SOUTHBOUND, PEACE VS CHAOS and 5AM. Explore CDVRS releases, music videos and production credits.",
    images: ["/covers/Southbound.png"],
  },
};

export default function MusicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
