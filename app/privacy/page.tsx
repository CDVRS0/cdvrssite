import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";
import { CookieSettingsButton } from "../components/CookieConsent";

export const metadata: Metadata = {
  title: "Privacy & Cookies",
  description: "Understand how CDVRSWRLD uses personal information, cookies and advertising measurement.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[rgb(var(--background))] text-[rgb(var(--foreground))]">
      <Navbar />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-40 sm:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[rgb(var(--accent))]">CDVRSWRLD</p>
        <h1 className="mt-4 font-mono text-4xl font-black uppercase sm:text-6xl">Privacy &amp; cookies</h1>
        <p className="mt-4 text-sm text-[rgb(var(--muted))]">Last updated 27 December 2026</p>
        <div className="mt-10 space-y-8 leading-7">
          <section><h2 className="mb-3 text-2xl font-bold">Who we are</h2><p>CDVRSWRLD is the website of Cameron Dankwa (CDVRS), including the No Pressure artist discovery platform. For privacy questions or requests, contact <a className="underline" href="mailto:itscdvrs@gmail.com">itscdvrs@gmail.com</a> or use our <Link href="/contact" className="underline">contact page</Link>.</p></section>
          <section><h2 className="mb-3 text-2xl font-bold">Artist applications and enquiries</h2><p>When you apply through No Pressure, Tally collects the information you provide, including your name, artist name, email, age, genre, description and music links. We use this information to assess your application, respond to you, and consider potential artist opportunities. We process it to respond to your request, take steps towards a potential collaboration and manage legitimate artist-discovery activities. Application submission does not subscribe you to marketing. Please do not include sensitive personal information in your answers.</p><p className="mt-3">Tally hosts the application form and processes submissions for us. See <a className="underline" href="https://tally.so/help/gdpr" target="_blank" rel="noopener noreferrer">Tally&apos;s privacy information</a>. We keep application and enquiry details for as long as necessary to review or respond and manage resulting relationships, and where needed to meet legal obligations.</p></section>
          <section><h2 className="mb-3 text-2xl font-bold">Cookies and device storage</h2><p>Our site uses storage for essential preferences, including your theme and your marketing cookie choice. The choice is remembered for up to 180 days. You can change it at any time by selecting <CookieSettingsButton /> in the footer.</p><div className="mt-4 overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="border-b border-current/25"><th className="p-3">Technology</th><th className="p-3">Purpose</th><th className="p-3">Choice</th></tr></thead><tbody>
          <tr className="border-b border-current/15"><td className="p-3">cdvrs-theme</td><td className="p-3">Remember appearance preferences.</td><td className="p-3">Essential preference</td></tr>
          <tr className="border-b border-current/15"><td className="p-3">cdvrs-marketing-consent-v2</td><td className="p-3">Remember your accept/reject choice.</td><td className="p-3">Essential preference</td></tr>
          <tr className="border-b border-current/15"><td className="p-3">Vercel Web Analytics</td><td className="p-3">Aggregate page views and destination clicks, without analytics cookies.</td><td className="p-3">Cookieless statistics</td></tr>
          <tr className="border-b border-current/15"><td className="p-3">Meta Pixel (_fbp, _fbc where applicable)</td><td className="p-3">Measure advertising visits and completed applications; may support advertising audiences.</td><td className="p-3">Optional: only after consent</td></tr>
          <tr className="border-b border-current/15"><td className="p-3">TikTok Pixel (_ttp and related advertising identifiers)</td><td className="p-3">Measure site visits and completed applications; may support advertising audiences.</td><td className="p-3">Optional: only after consent</td></tr>
          </tbody></table></div><p className="mt-4">Third-party services such as Tally, YouTube and Spotify may use their own storage or receive technical data when you use an embedded form or player or visit their sites. Their own privacy information applies to those services. Optional Meta and TikTok tracking is not required to submit an application.</p></section>
          <section><h2 className="mb-3 text-2xl font-bold">Advertising measurement</h2><p>If you accept optional marketing cookies, the Meta Pixel on the No Pressure page sends page view and completed application events to Meta. Meta can receive browser and device information, IP address, page URL and ad-related identifiers. We do not send your submitted name, email, age, music links or other form answers to Meta via the Pixel. We do not enable advanced matching. See <a className="underline" href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">Meta’s Privacy Policy</a>. If you accept, the TikTok Pixel also measures page visits across CDVRSWRLD, No Pressure page views and completed applications. TikTok may receive browser and device information, IP address, page URL, and advertising identifiers. Our server may send the same No Pressure events, with a shared event ID for deduplication and consenting TikTok click or cookie identifiers. We do not send application answers, email, phone or other customer identifiers through this integration, and automatic advanced matching is not enabled in our code. See <a className="underline" href="https://www.tiktok.com/legal/page/eea/privacy-policy/en" target="_blank" rel="noopener noreferrer">TikTok’s Privacy Policy</a>. You can withdraw consent at any time without affecting your application.</p></section>
          <section><h2 className="mb-3 text-2xl font-bold">Your rights</h2><p>You may request access to, correction or deletion of your information, restriction of processing, portability where applicable, or object to processing. If processing relies on consent, you can withdraw that consent. Contact us using the details above. You also have the right to complain to the <a href="https://ico.org.uk/make-a-complaint/" className="underline" target="_blank" rel="noopener noreferrer">Information Commissioner&apos;s Office (ICO)</a>.</p></section>
        </div>
        <div className="mt-10 flex flex-wrap gap-5"><CookieSettingsButton /><Link href="/no-pressure#apply" className="underline underline-offset-4">Return to No Pressure application ↗</Link></div>
      </article>
    </main>
  );
}
