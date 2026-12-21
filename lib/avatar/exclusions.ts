// What Amelia must never find: work that is not visible on the site.
//
// THE IDEAS DASHBOARD IS OUT (Edwin, 21 December 2026). It is off the rail
// (lib/vibe-projects.ts offRailVibeProjects): the chat can still discuss it
// when asked, but nothing on the site shows it, so a voice guide must not
// recommend it or bring it up. Not done with an instruction to her — an
// instruction can be ignored. Done by REMOVING it from what read_section
// serves, so there is nothing to find, and from what show_link resolves, so
// there is nothing to link.
//
// WHAT IS REMOVED from lib/edwin-context.md before it is cut into sections,
// heading line through the line before the next heading at the same or a
// higher level — so it leaves its parents' text too ("## Projects",
// "## Personal", "### In His Own Words" all contain their subsections):
//
//   - "### Ideas Dashboard — built at FutureFit AI": the generated project
//     section (from lib/vibe-projects.ts).
//   - "#### The project I'm most proud of": his answer is the Dashboard, end
//     to end.
//
// KEPT, on purpose: "#### Collaborating with PMs and cross-functional teams",
// about pulling feedback from Canny, Clarify and Heap and shared dashboards.
// It never names the Dashboard, and it is the work the résumé shows ("Built
// integrations across Canny, Clarify, and Heap"), which IS on the site.
//
// HELD BY scripts/check-avatar.mjs: each heading below matches exactly one
// line of the document (a renamed heading fails, rather than quietly
// excluding nothing); no text read_section can return — any section, the
// index, a truncated section's subsection list — matches AMELIA_DENIED; and
// every off-rail project's slug is in AMELIA_EXCLUDED_SLUGS, so a second
// hidden project cannot reach her by default.
//
// No fs, no node imports: the panel imports the slug list in the browser.

/** Heading lines, exactly as they stand in lib/edwin-context.md. */
export const AMELIA_EXCLUDED_HEADINGS: readonly string[] = [
  "### Ideas Dashboard — built at FutureFit AI",
  "#### The project I'm most proud of",
]

/** Projects show_link refuses, whatever she asks for. */
export const AMELIA_EXCLUDED_SLUGS: readonly string[] = ["futurefit-ideas-dashboard"]

/** Words that identify the Dashboard and appear nowhere else in the
 *  document: if any reaches a tool result, the exclusion has a hole. */
export const AMELIA_DENIED: readonly RegExp[] = [
  /ideas[ -]dashboard/i,
  /\b457\b/,
  /outrank/i,
  /\bTop 10\b/,
  /Quick Wins/,
]

/** The document with every excluded block removed. Pure: the same text in
 *  gives the same text out, so the gate can compute it independently. */
export function withoutExcluded(markdown: string): string {
  const lines = markdown.split("\n")
  const drop = new Set<number>()
  for (const heading of AMELIA_EXCLUDED_HEADINGS) {
    const at = lines.indexOf(heading)
    if (at < 0) continue // check:avatar fails on this; serving goes on
    const level = /^(#+)/.exec(heading)![1].length
    let end = lines.length
    for (let j = at + 1; j < lines.length; j++) {
      const m = /^(#{1,6})\s/.exec(lines[j])
      if (m && m[1].length <= level) {
        end = j
        break
      }
    }
    for (let i = at; i < end; i++) drop.add(i)
  }
  return lines.filter((_, i) => !drop.has(i)).join("\n")
}
