import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import catalogue from "./data/discography.json";
import MusicSection from "./components/MusicSection";
import ArtistJournal from "./components/ArtistJournal";
import Link from "next/link";
import Image from "next/image";
import JsonLd from "./components/JsonLd";
import { siteUrl, artistId, websiteId } from "./data/site";
export default function Home() {
  return (
    <main className="artist-site">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": websiteId,
        name: "CDVRS",
        alternateName: "CDVRSWRLD",
        url: `${siteUrl}/`,
        inLanguage: "en-GB",
        about: { "@id": artistId },
        publisher: { "@id": artistId },
      }} />
      <Navbar />
      <HeroSection />
      <div className="rotation-band">
        <Image src="/covers/Southbound.png" width={88} height={88} alt="" />
        <Link href="/music/southbound">
          <span className="eyebrow">On rotation / 2026</span>
          <strong>SOUTHBOUND</strong>
        </Link>
        <a href={catalogue.find(record => record.title === "SOUTHBOUND")!.spotify}
          target="_blank" rel="noopener noreferrer" aria-label="Listen on Spotify">
          <span>Listen on Spotify </span>↗
        </a>
      </div>
      <MusicSection />
      <ArtistJournal />
      <section className="artist-film">
        <div>
          <p className="eyebrow">SOUND, WITH A PICTURE.</p>
          <h2>
            See what
            <br />
            I’m <em>hearing.</em>
          </h2>
          <Link className="artist-button" href="/music#music-videos">
            Watch the music ↗
          </Link>
        </div>
        <Link
          href="/music#music-videos"
          className="film-still"
          aria-label="Watch PEACE VS CHAOS and more CDVRS music videos"
        >
          <Image
            src="/videos/peace-vs-chaos.jpg"
            alt="Still from the PEACE VS CHAOS music video"
            fill
            sizes="(max-width:700px) 90vw,60vw"
            className="object-cover"
          />
          <span aria-hidden="true">PLAY ↗</span>
        </Link>
      </section>
    </main>
  );
}
