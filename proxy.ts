import { NextResponse, type NextRequest } from "next/server";

// The former one-page site used ?section= links. Retire those URLs at the
// server so crawlers and visitors reach the same current destination.
const legacySections: Record<string, string> = {
  bio: "/about",
  music: "/music",
  socials: "/#socials",
  cdvrswrld: "/cdvrswrld",
  contact: "/contact",
  events: "/events",
  shop: "/shop",
  "no-pressure": "/no-pressure",
  sports: "/sports",
  videos: "/videos",
};

export function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname !== "/" ||
    !["GET", "HEAD"].includes(request.method) ||
    !request.nextUrl.searchParams.has("section")
  ) {
    return NextResponse.next();
  }

  const section = request.nextUrl.searchParams.get("section") ?? "";
  const destination = Object.hasOwn(legacySections, section)
    ? legacySections[section]
    : "/";
  const url = request.nextUrl.clone();
  const [pathname, fragment] = destination.split("#");
  url.pathname = pathname;
  url.hash = fragment ?? "";
  // Preserve campaign attribution, but never carry the retired selector to
  // its destination (including empty, unknown or repeated selectors).
  url.searchParams.delete("section");

  return NextResponse.redirect(url, 308);
}

export const config = { matcher: "/" };
