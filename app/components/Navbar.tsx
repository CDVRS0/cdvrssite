"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="artist-nav">
      <Link href="/" aria-label="CDVRS home" className="artist-wordmark">
        CDVRS<span>✳</span>
      </Link>
      <nav id="artist-menu" data-open={open} aria-label="Main navigation">
        {[
          { href: "/", label: "Home" },
          { href: "/music", label: "Music" },
          { href: "/cdvrswrld", label: "My World" },
        ].map((link) => (
          <Link
            key={link.href}
            onClick={() => setOpen(false)}
            href={link.href}
            aria-current={path === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Link href="/contact" className="nav-contact">
        Let’s talk <span aria-hidden="true">↗</span>
      </Link>
      <button className="artist-menu-toggle" aria-expanded={open} aria-controls="artist-menu"
        aria-label="Menu" onClick={() => setOpen(!open)}>{open ? "×" : "☰"}</button>
    </header>
  );
}
