import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Cameron Dankwa",
  description:
    "Learn about Cameron Dankwa, known as CDVRS: a UK-based recording artist, producer and audio engineer, and COO at Grind & Ghost.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Cameron Dankwa CDVRS",
    description:
      "The story, music, and creative world of UK-based artist and producer Cameron Dankwa, known as CDVRS.",
    url: "/about",
    images: [{ url: "/covers/HAPPY_C.JPG", alt: "Cameron Dankwa CDVRS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Cameron Dankwa | CDVRS",
    description: "Meet Cameron Dankwa, the UK recording artist, producer and mixing/mastering engineer behind CDVRS.",
    images: ["/covers/HAPPY_C.JPG"],
  },
};

export default function AboutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
