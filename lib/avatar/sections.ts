// What Amelia knows: lib/edwin-context.md, the file the chat reads. NOT A
// COPY. There is no second file, no JSON export, no build step: the server
// reads the same markdown the chat route reads, on the same path. Part of it
// goes in her system prompt (persona.ts, through promptParts below); the
// rest she reads with read_section (readSection below, answered by
// /api/avatar/tool). scripts/check-avatar.mjs asserts the path, the absence
// of any copy, that every piece of the prompt is a verbatim slice of the
// served file, and that every section is readable whole.
//
// A HYBRID, UNDER 20,000 (Edwin, 25 Dec 2026). From 22 Dec the whole served
// document went in the prompt (61,508 chars with her instructions) after
// testing showed her shallow on looked-up fragments. Nuance refused it with
// prompt_too_long. Its limit for system_prompt is 20,000 (docs /limits,
// /configure/prompt, /errors). The 64,000 we built to is the field's schema
// maximum in its API reference and openapi.json — a real bound, enforced
// with a 422, but not the one that refuses a prompt — and on 22 Dec the
// prompt page already warned that the prompt shares a length limit with
// the platform's own instructions and that a few thousand characters is
// plenty. We read past that warning. So:
//   - IN THE PROMPT: the bio sections whole (PROMPT_WHOLE), his short
//     answers whole (SHORT_ANSWER_CHARS), and a summary of each project made
//     of its own opening paragraphs — enough to know what exists and to
//     recommend it without a lookup.
//   - BEHIND read_section: everything, each section whole. A result is up to
//     RESULT_MAX_CHARS — Nuance's 24,000 — so a long answer arrives in one
//     piece rather than as a fragment.
//
// MINUS WHAT IS NOT ON THE SITE. The Ideas Dashboard's blocks are cut out
// (lib/avatar/exclusions.ts) before anything is split, prompted or read.
//
// Imported by scripts/check-avatar.mjs under type-stripping
// (scripts/ts-extensionless.mjs), so: relative imports, no parameter
// properties, no enums.
import { readFileSync } from "fs"
import { join } from "path"
import { foldAscii } from "./ascii"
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

// ── What goes in her prompt ─────────────────────────────────────────────

/** Sections that go in her prompt whole: who he is, his background, his
 *  roles and Outside Work (Edwin, 25 Dec 2026). Ids, each checked to exist. */
export const PROMPT_WHOLE = [
  "who-edwin-is",
  "contact",
  "tools-methodologies",
  "work-history-chronological",
  "additional-roles-not-in-portfolio-case-studies",
  "education",
  "available-documents",
  "background",
  "outside-work",
  "availability",
]

/** His own answers (under In His Own Words) this short go in whole; longer
 *  ones are read with read_section. */
export const SHORT_ANSWER_CHARS = 300

/** The paragraphs a project's summary is made of, after its heading and its
 *  Slug / Status / Role lines: its first paragraph, then these — the
 *  impacts so she can say which results are clearest without a lookup. */
const SUMMARY_LEADS = ["**Key impacts:**", "**My role:**", "**What was at stake:**"]

const ANSWERS_ID = "in-his-own-words"
const PROJECTS_ID = "projects"

const children = (ss: Section[], parent: Section) =>
  ss.filter((c) => c.level === parent.level + 1 && parent.text.includes(c.text))

/** A project's summary: verbatim lines and paragraphs of its section. */
export function projectSummary(s: Section): string {
  const paras = s.text.split(/\n\n+/)
  const head = paras[0].split("\n").filter((l) => /^#{2,4}\s|^- \*\*(Slug|Status|Role):\*\*/.test(l))
  const body = paras.slice(1).filter((p) => !/^- \*\*/.test(p) && p.trim() !== "---")
  const first = body.find((p) => !/^\*\*/.test(p))
  const leads = SUMMARY_LEADS.map((l) => body.find((p) => p.startsWith(l))).filter((p): p is string => !!p)
  return [head.join("\n"), ...(first ? [first] : []), ...leads].join("\n\n")
}

export type PromptParts = {
  /** The bio sections and short answers, whole. */
  bio: string
  /** A summary of each project, with the id to read it by. */
  projects: string
  /** The ids she can read beyond the projects: the case-study deck and his
   *  longer answers, by topic. */
  library: string
}

/** The parts of the document her prompt carries, folded to ASCII. */
export function promptParts(ss: Section[] = loadSections()): PromptParts {
  const byId = (id: string) => {
    const s = ss.find((x) => x.id === id)
    if (!s) throw new Error(`sections.ts: no section ${id}`)
    return s
  }
  const answers = children(ss, byId(ANSWERS_ID))
  const short = answers.filter((a) => a.text.length <= SHORT_ANSWER_CHARS)
  const whole = [...PROMPT_WHOLE.map(byId), ...short]
  const projects = children(ss, byId(PROJECTS_ID))
  const wholeIds = new Set(whole.map((s) => s.id))
  // Top-level sections not whole in the prompt, beyond the projects and the
  // personal section's parts (listed by their own ids): the deck.
  const others = ss.filter((s) => s.level === 2 && !wholeIds.has(s.id) && ![PROJECTS_ID, "personal"].includes(s.id))
  const long = answers.filter((a) => !wholeIds.has(a.id))
  return {
    bio: foldAscii(whole.map((s) => s.text).join("\n\n")),
    projects: foldAscii(projects.map((p) => `${projectSummary(p)}\n\n(Full section: ${p.id})`).join("\n\n")),
    library: [...others.map((s) => s.id), ...long.map((s) => s.id)].join(", "),
  }
}

// ── read_section ───────────────────────────────────────────────────────

/** Nuance's limit on one tool result's output: 24,000 characters, an object
 *  counted as its compact JSON (docs.nuancelabs.ai/limits, Size limits,
 *  checked live 25 Dec 2026; the SDK's ToolOutput says the same). As
 *  generous as that allows (Edwin, 25 Dec): every result, its footer
 *  included, is at most this, as plain text; check:avatar measures every
 *  section's. */
export const RESULT_MAX_CHARS = 24_000

export type ToolResult = string | { error: { message: string } }

/** The answer to one read_section call: the section's own text, folded to
 *  ASCII, as plain text — whole when it fits, otherwise as many of its
 *  subsections as fit, whole, and the ids of the rest. Arguments come from
 *  the persona, so they are checked, never trusted. */
export function readSection(args: unknown, ss: Section[] = loadSections()): ToolResult {
  const raw = args && typeof args === "object" ? (args as { section?: unknown }).section : undefined
  const id = typeof raw === "string" ? raw.trim().toLowerCase() : ""
  const s = ss.find((x) => x.id === id) ?? ss.find((x) => x.id === slug(id))
  if (!s) {
    return { error: { message: `No section called ${id.slice(0, 80) || "(none)"}. Use an id from the list in your instructions.` } }
  }
  if (s.text.length <= RESULT_MAX_CHARS) return foldAscii(s.text)
  // Too long whole: its own lead, then whole subsections while they fit,
  // stepping into a subsection too long to fit and packing ITS parts the
  // same way. What does not fit is named, to read by id — and if naming it
  // pushes the result over, the last whole part goes back to be named too.
  const parts: { text: string; sec: Section | null }[] = []
  const rest: Section[] = []
  let size = 0
  const take = (text: string, sec: Section | null) => {
    parts.push({ text, sec })
    size += text.length + 2
  }
  const pack = (sec: Section) => {
    const kids = children(ss, sec)
    const lead = kids.length ? sec.text.slice(0, sec.text.indexOf(kids[0].text)).trim() : ""
    if (!kids.length || size + lead.length + 2 > RESULT_MAX_CHARS) return rest.push(sec)
    take(lead, null)
    for (const k of kids) {
      if (size + k.text.length + 2 <= RESULT_MAX_CHARS) take(k.text, k)
      else pack(k)
    }
  }
  pack(s)
  const footer = () => (rest.length ? `\n\n[The rest of this section, to read by id: ${rest.map((r) => r.id).join(", ")}]` : "")
  const body = () => parts.map((x) => x.text).join("\n\n")
  while (body().length + footer().length > RESULT_MAX_CHARS) {
    const at = parts.map((x) => x.sec !== null).lastIndexOf(true)
    if (at < 0) break
    rest.unshift(parts.splice(at, 1)[0].sec as Section)
  }
  const more = footer()
  return foldAscii(body() + more)
}
