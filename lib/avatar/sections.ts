// What Amelia knows: lib/edwin-context.md, the file the chat reads. NOT A
// COPY. There is no second file, no JSON export, no build step: the server
// reads the same markdown the chat route reads, on the same path, and puts
// it — whole, minus what is not on the site — in her system prompt
// (persona.ts). scripts/check-avatar.mjs asserts that: the path, the absence
// of any copy, and that the prompt carries the served file verbatim.
//
// WHOLE, NOT LOOKED UP (Edwin, 22 Dec 2026). Until then she read it a
// section at a time with a read_section tool, and in testing she looked
// things up mid-conversation and commented on them shallowly, and once said
// "Outside Work" was not covered without looking. The served document is
// under Nuance's 64,000-character prompt cap, so it all goes in and the tool
// is gone. The cost: any edit to the document is a new prompt, so a new
// Nuance review, and check:avatar fails until the fingerprint is updated.
//
// MINUS WHAT IS NOT ON THE SITE. The Ideas Dashboard's blocks are cut out
// (lib/avatar/exclusions.ts). The sections below are still how the gates
// see the document: every heading is a section.
//
// Imported by scripts/check-avatar.mjs under type-stripping
// (scripts/ts-extensionless.mjs), so: relative imports, no parameter
// properties, no enums.
import { readFileSync } from "fs"
import { join } from "path"
import { withoutExcluded } from "./exclusions"


export type Section = {
  /** Slug of the heading, unique in the document: what the persona passes. */
  id: string
  title: string
  level: number
  /** Heading line through the line before the next heading at the same or a
   *  higher level, verbatim. */
  text: string
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents go: "résumé" -> "resume"
    .replace(/[^\x00-\x7f]/g, " ") // dashes split: "2021–Apr" -> "2021 apr"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** Every heading of level 2 to 4 becomes a section. HTML comments (the
 *  generated-region markers) are dropped from the text a section returns —
 *  they are instructions for editors, not content. */
export function sectionsFrom(markdown: string): Section[] {
  const lines = markdown.split("\n")
  const heads: { at: number; level: number; title: string }[] = []
  lines.forEach((line, at) => {
    const m = /^(#{2,4})\s+(.+?)\s*$/.exec(line)
    if (m) heads.push({ at, level: m[1].length, title: m[2] })
  })
  const seen = new Map<string, number>()
  return heads.map((h, i) => {
    let end = lines.length
    for (let j = i + 1; j < heads.length; j++) {
      if (heads[j].level <= h.level) {
        end = heads[j].at
        break
      }
    }
    const base = slug(h.title) || "section"
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    const text = lines
      .slice(h.at, end)
      .join("\n")
      .replace(/<!--[\s\S]*?-->\n?/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
    return { id: n === 1 ? base : `${base}-${n}`, title: h.title, level: h.level, text }
  })
}

/** HTML comments (the generated-region markers) are instructions for
 *  editors, not content: dropped, and the blank lines they leave folded. */
const clean = (markdown: string) => markdown.replace(/<!--[\s\S]*?-->\n?/g, "").replace(/\n{3,}/g, "\n\n")

let cache: string | null = null

/** The document as she gets it: the file, minus its exclusions and editor
 *  comments. Read at first use and kept for the life of the instance, like
 *  the chat route's module-scope read. A deploy is what changes it. */
export function servedDocument(): string {
  // LITERAL ARGUMENTS, the same call the chat route makes, and check:avatar
  // asserts both. Not a spread constant: Turbopack cannot see through one,
  // warned, and traced the whole project into this route.
  if (cache === null) cache = clean(withoutExcluded(readFileSync(join(process.cwd(), "lib", "edwin-context.md"), "utf8"))).trim()
  return cache
}

/** The served document cut at its headings: how the gates walk it. */
export function loadSections(): Section[] {
  return sectionsFrom(servedDocument())
}
