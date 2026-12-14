import catalogue from "./discography.json";
import details from "./release-details.json";

export const featuredReleases = details.map(detail => ({
  ...catalogue.find(release => release.id === detail.id)!,
  ...detail,
}));

export function releasePath(id: string) {
  const detail = details.find(release => release.id === id);
  return detail ? `/music/${detail.slug}` : undefined;
}
