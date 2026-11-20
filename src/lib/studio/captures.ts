/**
 * Full-page captures of live client sites, browsed inside the studio's showroom.
 * Most of these sites refuse to be framed (Shopify sends `frame-ancestors 'none'`,
 * others `SAMEORIGIN`), so the showroom scrolls a real capture and links out to the
 * live site. Re-capture after a site changes; heights are the captured pixel heights.
 */
export type Capture = { src: string; width: number; height: number }
export type SiteCapture = { desktop: Capture; mobile: Capture }

const c = (desktop: string, dh: number, mobile: string, mh: number): SiteCapture => ({
  desktop: { src: `/media/${desktop}`, width: 1440, height: dh },
  mobile: { src: `/media/${mobile}`, width: 390, height: mh },
})

export const siteCaptures: Record<string, SiteCapture> = {
  "corso-velle": c("corso-velle-full-desktop.7d0de3bf06.jpg", 5520, "corso-velle-full-mobile.a76aa77abb.jpg", 5478),
  "dhaka-chronicles": c("dhaka-chronicles-full-desktop.9490617347.jpg", 6300, "dhaka-chronicles-full-mobile.7de4916092.jpg", 7596),
  tajwater: c("tajwater-full-desktop.b7d18dbdce.jpg", 6300, "tajwater-full-mobile.c920fc49bf.jpg", 7596),
}

/** Short host for the address bar. */
export const hostOf = (url: string) => {
  try {
    const u = new URL(url)
    return u.host.replace(/^www\./, "") + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, ""))
  } catch {
    return url
  }
}

type Captureable = { slug: string; title: string; category: string; description: string; tech: string[]; liveUrl: string; hidden?: boolean }

/** Projects with a live URL and a capture, in content order, ready for the showroom. */
export function showroomSites(projects: Captureable[]) {
  return projects
    .filter((p) => !p.hidden && p.liveUrl && siteCaptures[p.slug])
    .map(({ slug, title, category, description, tech, liveUrl }) => ({ slug, title, category, description, tech, liveUrl, capture: siteCaptures[slug] }))
}
