import Link from "next/link";
import { CookieSettingsButton } from "./CookieConsent";
import { artistProfiles } from "../data/site";
export default function Footer() {
  return (
    <footer className="artist-footer" id="socials">
      <div className="footer-top">
        <div>
          <p className="eyebrow">Stay close to the music.</p>
          <h2>
            Same world.
            <br />
            <em>Different frequencies.</em>
          </h2>
        </div>
        <div className="footer-socials">
          {artistProfiles.map(profile => (
            <a key={profile.name} href={profile.url} target="_blank" rel="noopener noreferrer">{profile.name} ↗</a>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} CDVRS &amp; Grind And Ghost.</p>
        <p>Music. People. Possibility.</p>
        <Link href="/contact">Contact ↗</Link>
      </div>
      <nav className="footer-pages" aria-label="Explore CDVRS">
        <Link href="/about">About CDVRS</Link>
        <Link href="/music">Music &amp; releases</Link>
        <Link href="/videos">Music videos</Link>
        <Link href="/cdvrswrld">CDVRSWRLD</Link>
        <Link href="/no-pressure">No Pressure</Link>
        <Link href="/sports">CDVRS Sports</Link>
        <Link href="/contact">Contact CDVRS</Link>
        <Link href="/privacy">Privacy &amp; cookies</Link>
        <CookieSettingsButton />
      </nav>
    </footer>
  );
}
