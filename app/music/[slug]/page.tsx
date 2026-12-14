import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import JsonLd from "../../components/JsonLd";
import SouthboundPress from "../../components/SouthboundPress";
import { featuredReleases } from "../../data/releases";
import { siteUrl, artistId, websiteId } from "../../data/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return featuredReleases.map(({ slug }) => ({ slug }));
}

async function getRelease(params: Props["params"]) {
  const { slug } = await params;
  const release = featuredReleases.find(item => item.slug === slug);
  if (!release) notFound();
  return release;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const release = await getRelease(params);
  const title = `${release.title} — ${release.artists} | Listen, Tracks & Credits`;
  const url = `/music/${release.slug}`;
  return {
    title: { absolute: title },
    description: release.description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "CDVRS", title, description: release.description, url, images: [{ url: release.cover, alt: `${release.title} by ${release.artists}` }] },
    twitter: { card: "summary_large_image", title, description: release.description, images: [release.cover] },
  };
}

export default async function ReleasePage({ params }: Props) {
  const release = await getRelease(params);
  const url = `${siteUrl}/music/${release.slug}`;
  const albumId = `${url}#release`;
  return (
    <div className="artist-site min-h-screen">
      <Navbar />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "WebPage", "@id": url, url, name: `${release.title} by ${release.artists}`, isPartOf: { "@id": websiteId }, mainEntity: { "@id": albumId } },
        { "@type": "MusicAlbum", "@id": albumId, name: release.title, url, description: release.description, image: `${siteUrl}${release.cover}`, datePublished: release.date, byArtist: { "@id": artistId }, numTracks: release.tracks.length, albumReleaseType: `https://schema.org/${release.type === "EP" ? "EPRelease" : "SingleRelease"}`, sameAs: [release.spotify, release.apple].filter(Boolean), track: { "@type": "ItemList", itemListElement: release.tracks.map(track => ({ "@type": "ListItem", position: track.position, item: { "@type": "MusicRecording", "@id": `${url}#track-${track.position}`, name: track.name, duration: `PT${track.durationSeconds}S`, byArtist: { "@id": artistId }, inAlbum: { "@id": albumId }, sameAs: track.apple } })) } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Music", item: `${siteUrl}/music` },
          { "@type": "ListItem", position: 3, name: release.title, item: url },
        ] },
      ] }} />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-36 sm:px-10">
        <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap gap-3 text-sm">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/music">Music</Link><span aria-hidden="true">/</span><span aria-current="page">{release.title}</span>
        </nav>
        <section className="grid gap-10 md:grid-cols-2 md:items-center">
          <Image src={release.cover} alt={`${release.title} cover artwork`} width={600} height={600} sizes="(max-width: 767px) 90vw, 45vw" preload className="w-full" />
          <div>
            <p className="eyebrow">{release.type} · <time dateTime={release.date}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(release.date))}</time></p>
            <h1 className="mt-5 break-words font-mono text-5xl font-black sm:text-6xl">{release.title}</h1>
            <p className="mt-4 text-xl">{release.artists}</p>
            <p className="mt-6 leading-8">{release.description}</p>
            <div className="mt-8 flex flex-wrap gap-5">
              <a className="artist-button" href={release.spotify} target="_blank" rel="noopener noreferrer">Listen on Spotify ↗</a>
              {release.apple && <a className="artist-button" href={release.apple} target="_blank" rel="noopener noreferrer">Apple Music ↗</a>}
            </div>
          </div>
        </section>
        <section className="mt-16 border-t border-current/20 pt-10" aria-labelledby="tracks-heading">
          <h2 id="tracks-heading" className="font-mono text-3xl font-bold">Tracklist</h2>
          <ol className="mt-6 divide-y divide-current/15">
            {release.tracks.map(track => <li key={track.position} className="flex items-center justify-between gap-5 py-5">
              <div><span className="mr-4 opacity-60">{String(track.position).padStart(2, "0")}</span><a href={track.apple} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{track.name} ↗</a></div>
              <span>{Math.floor(track.durationSeconds / 60)}:{String(track.durationSeconds % 60).padStart(2, "0")}</span>
            </li>)}
          </ol>
        </section>
        <section className="mt-14 border-t border-current/20 pt-10" aria-labelledby="credits-heading">
          <h2 id="credits-heading" className="font-mono text-3xl font-bold">Credits</h2>
          <p className="mt-5">Performed by CDVRS. Explore Cameron Dankwa’s work across the records.</p>
          {release.tracks.filter(track => track.credits).map(track => <p key={track.position} className="mt-4 leading-7"><strong>{track.name}</strong> — CDVRS / Cameron Dankwa: {track.credits!.roles.join(", ")}. <a href={track.credits!.sources[0]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">View credits on Muso ↗</a></p>)}
          <Link href="/music#credits" className="mt-5 inline-block underline underline-offset-4">Explore production &amp; engineering credits →</Link>
        </section>
        {release.slug === "southbound" && <section className="mt-14" aria-label="Press coverage"><SouthboundPress /><p className="mt-6 leading-7">SOUTHBOUND also featured in <a href="https://diymusician.cdbaby.com/news/artist-release-roundup-june-2026/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">CD Baby’s June 2026 Artist Release Roundup ↗</a>.</p></section>}
        {release.videoId && <section className="mt-14" aria-labelledby="video-heading"><h2 id="video-heading" className="mb-6 font-mono text-3xl font-bold">Watch {release.title}</h2><iframe title={`${release.title} by CDVRS — music video`} src={`https://www.youtube-nocookie.com/embed/${release.videoId}`} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="aspect-video w-full border-0" /><a className="mt-4 inline-block underline underline-offset-4" href={`https://www.youtube.com/watch?v=${release.videoId}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></section>}
        <nav className="mt-16 flex flex-wrap gap-6 border-t border-current/20 pt-8" aria-label="More CDVRS releases">
          {featuredReleases.filter(item => item.slug !== release.slug).map(item => <Link key={item.slug} href={`/music/${item.slug}`} className="underline underline-offset-4">{item.title} →</Link>)}
          <Link href="/music" className="underline underline-offset-4">Full discography →</Link>
          <Link href="/about" className="underline underline-offset-4">About CDVRS →</Link>
        </nav>
      </main>
    </div>
  );
}
