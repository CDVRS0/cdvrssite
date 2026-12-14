export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.cdvrswrld.com").replace(/\/$/, "");
export const artistId = `${siteUrl}/#artist`;
export const websiteId = `${siteUrl}/#website`;
export const homeTitle = "CDVRS — Official Website | Recording Artist & Producer";
export const homeDescription = "Explore the music of CDVRS, UK recording artist and producer Cameron Dankwa. Listen to SOUTHBOUND, watch videos and discover the story behind the records.";

export const artistProfiles = [
  { name: "Spotify", url: "https://open.spotify.com/artist/1C1YzVPfV5sNBGwhMsNFRl" },
  { name: "Apple Music", url: "https://music.apple.com/gb/artist/cdvrs/1888536908" },
  { name: "YouTube", url: "https://www.youtube.com/@CDVRSWRLD" },
  { name: "Instagram", url: "https://www.instagram.com/camerondankwa/" },
  { name: "TikTok", url: "https://www.tiktok.com/@cdvrs_" },
];
