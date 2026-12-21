// What Amelia reads: lib/edwin-context.md, the file the chat reads, cut at its
// headings. NOT A COPY. There is no second file, no JSON export, no build
// step: the server reads the same markdown the chat route reads, on the same
// path, and answers `read_section` from it. scripts/check-avatar.mjs asserts
// that — the path, the absence of any copy, and that every section this
// returns is a verbatim slice of the file.
//
// WHY SECTIONS AND NOT THE WHOLE FILE. Nuance's system_prompt is capped at
// 64,000 characters and the document is larger than that on its own; every
// prompt change is also a Nuance review, capped per day. A tool result is
// neither: up to 24,000 characters, unreviewed. So the prompt stays small and
// static, and the document arrives one section at a time.
//
// MINUS WHAT IS NOT ON THE SITE. The Ideas Dashboard's blocks are cut out
// before the document is split (lib/avatar/exclusions.ts), so they leave
// their parent sections too. Everything served is still a verbatim slice of
// the file; there is just less of it.
//
// Imported by scripts/check-avatar.mjs under type-stripping
// (scripts/ts-extensionless.mjs), so: relative imports, no parameter
// properties, no enums.
import { readFileSync } from "fs"
import { join } from "path"
import { withoutExcluded } from "./exclusions"


/** Under Nuance's 24,000-character tool-result limit with room to spare;
 *  the pilot's measured lookups stayed well under 8,000. */
export const SECTION_MAX_CHARS = 8_000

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

let cache: Section[] | null = null

/** Read at first use and kept for the life of the instance, like the chat
 *  route's module-scope read. A deploy is what changes the document. */
export function loadSections(): Section[] {
  // LITERAL ARGUMENTS, the same call the chat route makes, and check:avatar
  // asserts both. Not a spread constant: Turbopack cannot see through one,
  // warned, and traced the whole project into this route.
  if (!cache) cache = sectionsFrom(withoutExcluded(readFileSync(join(process.cwd(), "lib", "edwin-context.md"), "utf8")))
  return cache
}

/** The outline the persona gets for `read_section("index")`: id and title,
 *  indented by level. */
export function outline(sections: Section[]): string {
  return sections.map((s) => `${"  ".repeat(s.level - 2)}${s.id}: ${s.title}`).join("\n")
}

export type ToolResult = Record<string, unknown>

/** The answer to one `read_section` call. Arguments come from the persona,
 *  so they are checked, never trusted. */
export function answerReadSection(args: unknown, sections: Section[] = loadSections()): ToolResult {
  const raw = args && typeof args === "object" ? (args as { section?: unknown }).section : undefined
  const id = typeof raw === "string" ? raw.trim().toLowerCase() : ""
  if (!id || id === "index") {
    return { sections: outline(sections) }
  }
  const s = sections.find((x) => x.id === id) ?? sections.find((x) => x.id === slug(id))
  if (!s) {
    return { error: { message: `No section called ${id.slice(0, 80)}. Call read_section with index to see the sections.` } }
  }
  if (s.text.length <= SECTION_MAX_CHARS) return { id: s.id, text: s.text }
  // Too long to send whole: the start, and the subsections to read instead.
  const children = sections.filter(
    (c) => c.level === s.level + 1 && s.text.includes(c.text.slice(0, 200))
  )
  return {
    id: s.id,
    text: s.text.slice(0, SECTION_MAX_CHARS),
    truncated: true,
    subsections: children.map((c) => `${c.id}: ${c.title}`),
  }
}
