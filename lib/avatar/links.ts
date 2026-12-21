// What show_link may put in front of a visitor: a page the site shows. Pure,
// so the panel calls it and scripts/check-avatar.mjs calls it with the
// site's real project list — the gate tests what the panel does, not what
// its source mentions.
//
// Never an excluded project (lib/avatar/exclusions.ts), even if it is later
// moved onto the rail; never an off-rail one, which has no page to link.
//
// Client-safe, and imported by the gate under type-stripping: relative
// imports only.
import type { ProjectIndexEntry } from "../project-index"
import { DOCUMENT_LINKS } from "./copy"
import { AMELIA_EXCLUDED_SLUGS } from "./exclusions"

export type Surfaced = { key: string; label: string; href: string }

export function resolveLink(raw: unknown, projects: readonly ProjectIndexEntry[]): Surfaced | null {
  const target = typeof raw === "string" ? raw.trim().toLowerCase() : ""
  if (target in DOCUMENT_LINKS) {
    const d = DOCUMENT_LINKS[target as keyof typeof DOCUMENT_LINKS]
    return { key: target, label: d.label, href: d.href }
  }
  if (AMELIA_EXCLUDED_SLUGS.includes(target)) return null
  const p = projects.find((x) => x.slug === target)
  if (!p || p.section === "off-rail") return null
  // Client and title, as the document heads the project: "Meridian — Mobile
  // Banking Redesign". The title alone can be a fragment.
  return { key: p.slug, label: `${p.client} — ${p.projectTitle}`, href: `/work/${p.slug}` }
}
