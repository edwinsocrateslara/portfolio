// The voice avatar's grounding: Amelia knows Edwin from lib/edwin-context.md —
// the chat's file — and from nothing else.
//
// WHAT THIS ASSERTS, each because the failure it catches would be silent:
//
//   1. ONE SOURCE OF TRUTH. The read_section tool reads lib/edwin-context.md,
//      the same path the chat route reads — not a copy, an export or a cache
//      file. Checked three ways, because any one alone can be fooled:
//        a) the path: sections.ts's CONTEXT_PATH is the file the chat route
//           reads, and the tool route answers through answerReadSection;
//        b) the behaviour: every section the tool returns is found in the
//           live file, and every heading in the file is a section — a stale
//           copy would differ from the file the moment the file changed;
//        c) the absence of a copy: no other file in the repo carries a long
//           run of the document's own text (the generated regions' SOURCES —
//           voice.md, projects.ts and the like — are where those runs come
//           from, so they are the exceptions, and lib/avatar/ is not one).
//   2. THE PROMPT IS WHAT NUANCE WILL TAKE. Plain ASCII (non-English
//      characters are refused with instructions_refused), under the 64,000
//      prompt cap, tool descriptions under 2,000, instructions under 65,536.
//   3. THE BIO CORE IN THE PROMPT IS THE DOCUMENT'S. § Who Edwin Is and
//      § Contact, folded to ASCII, equal BIO_CORE. Edit either section and
//      this fails until the prompt follows — and that edit is a Nuance review.
//   4. THE REVIEWED TEXT IS FINGERPRINTED. Any change to the prompt, the tool
//      instructions or the tools fails until APPROVED_FINGERPRINT is updated:
//      the moment to show Edwin the new text, before a token is minted with it.
//   6. NOTHING OFF THE SITE REACHES HER (Edwin, 21 Dec 2026). The blocks in
//      lib/avatar/exclusions.ts are cut out before the document is split:
//      each excluded heading matches exactly one line; no tool result — any
//      section, the index, a subsection list — carries a word that identifies
//      the Ideas Dashboard; those words DO occur in the raw file (so the check
//      is not vacuous); every other heading is still served; and every
//      off-rail project is on the excluded-slug list.
//   5. NOTHING IN A SECTION WOULD END A CALL. Nuance ends the conversation
//      (and counts toward a pause) when a tool result carries a phone number
//      other than an emergency line. No section may look like one.
//
//   node --import ./scripts/ts-extensionless.mjs scripts/check-avatar.mjs
import { readFileSync, readdirSync, statSync } from "fs"
import { join } from "path"
import { createHash } from "crypto"

const sections = await import("../lib/avatar/sections.ts")
const persona = await import("../lib/avatar/persona.ts")
const exclusions = await import("../lib/avatar/exclusions.ts")
const vibe = await import("../lib/vibe-projects.ts")

const problems = []
let ran = 0
const check = (cond, msg) => {
  ran++
  if (!cond) problems.push(msg)
}

const FILE = "lib/edwin-context.md"
const doc = readFileSync(FILE, "utf8")

// ── 1a. The path ──────────────────────────────────────────────────────────
// The same literal call in both files: the chat route and the tool's reader.
const READ = /readFileSync\(\s*join\(process\.cwd\(\),\s*"lib",\s*"edwin-context\.md"\)/
const chatRoute = readFileSync("app/api/chat/route.ts", "utf8")
check(READ.test(chatRoute), "the chat route no longer reads lib/edwin-context.md the way this gate expects — the two may have parted")
const sectionsSrc = readFileSync("lib/avatar/sections.ts", "utf8")
check(READ.test(sectionsSrc), "lib/avatar/sections.ts does not read lib/edwin-context.md with the chat route's call")
check((sectionsSrc.match(/readFileSync\(/g) ?? []).length === 1, "lib/avatar/sections.ts reads more than one file")
const otherReads = [...sectionsSrc.matchAll(/["'`]([^"'`\n]+\.(?:md|json|txt))["'`]/g)].map((m) => m[1]).filter((p) => p !== "edwin-context.md")
check(otherReads.length === 0, `sections.ts names another data file: ${otherReads.join(", ")}`)
const toolRoute = readFileSync("app/api/avatar/tool/route.ts", "utf8")
check(
  /from "@\/lib\/avatar\/sections"/.test(toolRoute) && /answerReadSection\(/.test(toolRoute),
  "app/api/avatar/tool/route.ts does not answer through lib/avatar/sections.ts answerReadSection"
)

// ── 1b. The behaviour ─────────────────────────────────────────────────────
const live = sections.loadSections()
const fresh = sections.sectionsFrom(exclusions.withoutExcluded(doc))
check(live.length > 0, "loadSections() returned nothing")
check(
  JSON.stringify(live) === JSON.stringify(fresh),
  "loadSections() differs from a fresh parse of lib/edwin-context.md (minus its exclusions) — it is reading something else"
)
// Every heading outside an excluded block is served, by title — computed
// here from the raw file, not through withoutExcluded, so a cut that ran
// past its block (taking a visible section with it) fails.
const docLines = doc.split("\n")
const inExcluded = new Set()
for (const h of exclusions.AMELIA_EXCLUDED_HEADINGS) {
  const at = docLines.indexOf(h)
  if (at < 0) continue
  const level = h.match(/^#+/)[0].length
  for (let j = at; j < docLines.length; j++) {
    const m = docLines[j].match(/^(#{1,6})\s/)
    if (j > at && m && m[1].length <= level) break
    inExcluded.add(j)
  }
}
const keptHeadings = docLines
  .map((l, i) => [l, i])
  .filter(([l, i]) => /^#{2,4}\s/.test(l) && !inExcluded.has(i))
  .map(([l]) => l.replace(/^#+\s+/, "").trim())
check(live.length === keptHeadings.length, `${keptHeadings.length} headings outside the exclusions, ${live.length} sections served`)
const servedTitles = new Set(live.map((s) => s.title))
for (const t of keptHeadings) check(servedTitles.has(t), `visible section "${t}" is not served — an exclusion ran past its block`)
// The file as served: its own lines minus the excluded ones (computed above,
// not by withoutExcluded), normalised as sectionsFrom normalises. A section
// whose parent lost an excluded child is a slice of THIS, not of the raw file.
const servedFile = docLines
  .filter((_, i) => !inExcluded.has(i))
  .join("\n")
  .replace(/<!--[\s\S]*?-->\n?/g, "")
  .replace(/\n{3,}/g, "\n\n")
for (const s of live) {
  const r = sections.answerReadSection({ section: s.id })
  const text = String(r.text ?? "")
  check(text.length > 0 && servedFile.includes(text), `section ${s.id}: what the tool returns is not in the live file (minus its exclusions)`)
  check(text.length <= 24_000, `section ${s.id}: ${text.length} chars, over Nuance's 24,000 tool-result limit`)
}
const index = sections.answerReadSection({ section: "index" })
check(typeof index.sections === "string" && index.sections.length < 24_000, "read_section(index) does not return the outline")
check("error" in sections.answerReadSection({ section: "not-a-section" }), "an unknown section is not an error")
check("error" in sections.answerReadSection({ section: { toString: 1 } }) || "sections" in sections.answerReadSection({ section: { toString: 1 } }), "a non-string section crashed the tool")

// ── 1c. No copy ───────────────────────────────────────────────────────────
// Windows of the document's own prose, taken from every section that has
// enough of it. A copy of the document carries them; nothing else should.
const SOURCES = new Set([
  FILE,
  "lib/sources/voice.md",
  "lib/sources/resume.txt",
  "lib/projects.ts",
  "lib/vibe-projects.ts",
  "lib/case-study-deck.ts",
  "lib/scripted-responses.ts",
  "lib/voice-answers.ts",
  "lib/currently-reading.ts",
  "components/about/about-pane.tsx",
  "components/shell/app-shell.tsx",
  "public/resume.txt",
])
const windows = live
  .map((s) => s.text.split("\n").find((l) => l.length >= 120 && !/^#/.test(l)))
  .filter(Boolean)
  .map((l) => l.slice(0, 120))
// A WALK, NOT `git ls-files`: the first version asked git, and a build with
// no .git directory (a scratch copy; possibly Vercel's) crashed the gate.
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".vercel", "out"])
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue
    const rel = dir === "." ? name : `${dir}/${name}`
    if (statSync(rel).isDirectory()) walk(rel, acc)
    else acc.push(rel)
  }
  return acc
}
const tracked = walk(".").filter((f) => !SOURCES.has(f) && /\.(md|json|txt|ts|tsx|mjs|js|html)$/.test(f) && f !== "package-lock.json")
const copies = []
for (const f of tracked) {
  let body
  try {
    if (statSync(f).size > 2_000_000) continue
    body = readFileSync(f, "utf8")
  } catch {
    continue
  }
  const hits = windows.filter((w) => body.includes(w)).length
  if (hits >= 3) copies.push(`${f} (${hits} passages)`)
}
check(windows.length >= 20, `only ${windows.length} sample passages — the no-copy check has too little to look for`)
check(copies.length === 0, `a copy of the document's text: ${copies.join(", ")}`)

// ── 6. Nothing off the site ───────────────────────────────────────────────
for (const h of exclusions.AMELIA_EXCLUDED_HEADINGS) {
  const n = docLines.filter((l) => l === h).length
  check(n === 1, `excluded heading "${h}" matches ${n} lines of the document, not 1 — renamed? it is excluding nothing`)
}
for (const re of exclusions.AMELIA_DENIED) {
  check(re.test(doc), `${re} no longer occurs in the document — the denial check for it would pass vacuously; update AMELIA_DENIED`)
}
const results = [sections.answerReadSection({ section: "index" }), ...live.map((s) => sections.answerReadSection({ section: s.id }))]
for (const r of results) {
  const body = JSON.stringify(r)
  for (const re of exclusions.AMELIA_DENIED) {
    const m = body.match(re)
    check(!m, `read_section(${r.id ?? "index"}) carries "${m?.[0]}" — the Ideas Dashboard is reachable`)
  }
}
for (const p of vibe.offRailVibeProjects) {
  check(exclusions.AMELIA_EXCLUDED_SLUGS.includes(p.slug), `off-rail project ${p.slug} is not in AMELIA_EXCLUDED_SLUGS — show_link would link it`)
  const own = live.find((s) => s.text.includes(`**Slug:** ${p.slug}`))
  check(!own, `off-rail project ${p.slug} has a section Amelia can read (${own?.id})`)
}
// show_link, by behaviour: resolveLink with the site's real project list,
// built the way app/(site)/layout.tsx builds it.
const links = await import("../lib/avatar/links.ts")
const { projects } = await import("../lib/projects.ts")
const { toProjectIndex } = await import("../lib/project-index.ts")
const siteIndex = [
  ...toProjectIndex(projects, "work"),
  ...toProjectIndex(vibe.vibeProjects, "vibe"),
  ...toProjectIndex(vibe.offRailVibeProjects, "off-rail"),
]
for (const p of siteIndex) {
  const got = links.resolveLink(p.slug, siteIndex)
  if (p.section === "off-rail") check(got === null, `show_link("${p.slug}") resolved — an off-rail project would be linked`)
  else check(got?.href === `/work/${p.slug}`, `show_link("${p.slug}") does not link /work/${p.slug}`)
}
// The off-rail rule holds on its own: a hidden project that nobody added to
// the excluded list is still refused.
const hidden = [{ ...siteIndex[0], slug: "a-future-hidden-project", section: "off-rail" }]
check(links.resolveLink("a-future-hidden-project", hidden) === null, "show_link links an off-rail project that is not on the excluded list")
// The excluded list holds on its own: an excluded project moved ONTO the
// rail is still refused.
for (const slug of exclusions.AMELIA_EXCLUDED_SLUGS) {
  const onRail = [{ ...siteIndex[0], slug, section: "work" }]
  check(links.resolveLink(slug, onRail) === null, `show_link("${slug}") resolves once the project is on the rail — the exclusion list is not consulted`)
  check(links.resolveLink(` ${slug.toUpperCase()} `, onRail) === null, `show_link refuses "${slug}" only in its exact spelling`)
}
const panelSrc = readFileSync("components/avatar/avatar-panel.tsx", "utf8")
check(/resolveLink\(/.test(panelSrc) && !/projects\.find\(/.test(panelSrc), "the panel resolves show_link targets itself instead of through lib/avatar/links.ts resolveLink")
check(!exclusions.AMELIA_DENIED.some((re) => re.test(persona.reviewedText())), "the persona prompt or tools mention the Ideas Dashboard")

// ── 2. What Nuance will take ──────────────────────────────────────────────
const nonAscii = (s) => [...new Set([...s].filter((c) => c.charCodeAt(0) > 127))]
const reviewed = persona.reviewedText()
check(nonAscii(reviewed).length === 0, `non-ASCII in the reviewed text: ${nonAscii(reviewed).join(" ")}`)
check(persona.SYSTEM_PROMPT.length <= 64_000, `system prompt is ${persona.SYSTEM_PROMPT.length} chars, over 64,000`)
check(persona.TOOL_INSTRUCTIONS.length <= 65_536, "tool instructions over 65,536")
for (const t of persona.TOOLS) {
  check((t.description ?? "").length <= 2_000, `tool ${t.name}: description over 2,000`)
  check(/^[A-Za-z0-9_-]{1,64}$/.test(t.name), `tool ${t.name}: name Nuance would refuse`)
  // Only the schema keywords Nuance's docs show (the pilot's rule).
  const keys = JSON.stringify(t.parameters).match(/"([a-zA-Z_]+)":/g)?.map((k) => k.slice(1, -2)) ?? []
  const allowed = new Set(["type", "properties", "required", "section", "target"])
  const odd = keys.filter((k) => !allowed.has(k))
  check(odd.length === 0, `tool ${t.name}: schema keywords Nuance does not document: ${odd.join(", ")}`)
}
check(persona.TOOLS.map((t) => t.name).sort().join() === "read_section,show_link", "the tool list changed")

// ── 3. The bio core is the document's ────────────────────────────────────
const core = ["who-edwin-is", "contact"].map((id) => live.find((s) => s.id === id)?.text ?? "").join("\n\n")
const unfoldable = nonAscii(core).filter((c) => !(c in persona.ASCII_FOLD))
check(unfoldable.length === 0, `§ Who Edwin Is / § Contact carry characters the fold does not cover: ${unfoldable.join(" ")}`)
check(
  persona.foldAscii(core) === persona.BIO_CORE,
  "BIO_CORE in lib/avatar/persona.ts no longer matches § Who Edwin Is + § Contact of lib/edwin-context.md. " +
    "Update it (folded to ASCII) — and that is a new Nuance review: show Edwin the text first."
)
check(persona.SYSTEM_PROMPT.includes(persona.BIO_CORE), "the system prompt does not carry BIO_CORE")

// ── 4. The fingerprint ────────────────────────────────────────────────────
const sha = createHash("sha256").update(reviewed).digest("hex")
check(
  sha === persona.APPROVED_FINGERPRINT,
  `the reviewed text changed: sha256 ${sha}, APPROVED_FINGERPRINT ${persona.APPROVED_FINGERPRINT}. ` +
    "Show Edwin the new prompt and tools, then update the fingerprint. The first mint with it is a Nuance review."
)

// ── 5. No section reads as a phone number ────────────────────────────────
// Digits in groups the way phone numbers are written: 10 or more digits
// joined only by spaces, dots, dashes or brackets. "106,372+" and
// "$10,500,000" use commas and do not match; that is the distinction Nuance
// would have to make too, which is why this is a guess at its detector and
// said so.
const PHONE = /(?<![\d,])(?:\+?\d[\s.()-]*){10,}(?![\d,])/
for (const s of live) {
  const m = PHONE.exec(s.text)
  check(!m, `section ${s.id}: "${m?.[0]}" reads like a phone number — Nuance ends a call on one in a tool result`)
}

// ── 7. She is Amelia, and says she is an AI ───────────────────────────────
// Edwin, 22 Dec 2026: her name is Amelia ("mira" is only Nuance's id for the
// face), and "Amelia is an AI, not Edwin." is one claim, in one wording,
// stated twice — opening the consent notice and on screen through the call.
{
  const copy = await import("../lib/avatar/copy.ts")
  const DISCLOSURE = "Amelia is an AI, not Edwin."
  check(copy.AI_DISCLOSURE === DISCLOSURE, `AI_DISCLOSURE is ${JSON.stringify(copy.AI_DISCLOSURE)}, not the approved ${JSON.stringify(DISCLOSURE)}`)
  check(copy.PRIVACY_NOTICE.startsWith(DISCLOSURE + " "), "the consent notice does not open with the AI disclosure")
  check(copy.PRIVACY_NOTICE.split(DISCLOSURE).length === 2, "the consent notice states the AI disclosure more than once")
  // Everything she says or the visitor reads names her Amelia, never the id.
  const shown = { ...copy.LABELS, RESTING_LINE: copy.RESTING_LINE, PRIVACY_NOTICE: copy.PRIVACY_NOTICE, CRISIS_LINE: copy.CRISIS_LINE, OPENING_INSTRUCTION: copy.OPENING_INSTRUCTION, SYSTEM_PROMPT: persona.SYSTEM_PROMPT, reviewed: JSON.stringify({ ...JSON.parse(persona.reviewedText()), persona: undefined }) }
  check(JSON.parse(persona.reviewedText()).persona === "mira", "the reviewed text no longer names Nuance's face id \"mira\" — PERSONA_ID stays (Edwin)")
  for (const [k, v] of Object.entries(shown)) check(!/mira/i.test(v), `${k} says "Mira"`)
  for (const k of ["RESTING_LINE", "CRISIS_LINE", "OPENING_INSTRUCTION", "SYSTEM_PROMPT"]) check(/\bAmelia\b/.test(shown[k]), `${k} does not name her Amelia`)
  check(/\bAmelia\b/.test(copy.LABELS.open), "the open control does not name her Amelia")
  // In the panel: rendered from the constant, inside the call, beside her
  // video (in the side column) and not inside the video's frame.
  const panel = readFileSync(join("components", "avatar", "avatar-panel.tsx"), "utf8")
  const call = panel.slice(panel.indexOf("{inCall && ("))
  const side = call.indexOf('className="avatar-side"'), frame = call.indexOf('className="avatar-video-frame"')
  const uses = [...call.matchAll(/\{AI_DISCLOSURE\}/g)].map((m) => m.index)
  check(panel.includes("{inCall && (") && uses.length === 1, `the call view renders {AI_DISCLOSURE} ${uses.length} times, not once`)
  check(uses.length === 1 && side > 0 && uses[0] > side && uses[0] < call.indexOf('className="avatar-footer"'), "the in-call disclosure is not in the side column beside her video")
  check(frame > 0 && side > frame, "the side column no longer follows the video frame — the disclosure's place is unchecked")
  check(!/Amelia is an AI|not Edwin/.test(panel.replace(/\{\/\*[\s\S]*?\*\/\}|\/\/.*$/gm, "")), "the panel writes the disclosure out instead of using AI_DISCLOSURE")
  check(panel.includes("{PRIVACY_NOTICE}"), "the consent screen does not render PRIVACY_NOTICE")
}

// ── Positive control: the gate can fail ──────────────────────────────────
// A section list built from a doctored file must NOT pass 1b.
{
  const doctored = sections.sectionsFrom(doc.replace("## Contact", "## Contact (copy)"))
  ran++
  if (JSON.stringify(doctored) === JSON.stringify(fresh)) problems.push("control: a doctored document parsed the same — 1b cannot fail")
}

if (problems.length) {
  console.error(`\ncheck:avatar — ${problems.length} problem(s)\n`)
  for (const p of problems) console.error(`  x ${p}`)
  console.error(`\n  Amelia's grounding has drifted from lib/edwin-context.md, or her prompt is one Nuance would refuse.\n`)
  process.exit(1)
}
console.log(
  `check:avatar — PASS, ${ran} checks: read_section serves lib/edwin-context.md (${live.length} sections, no copy in ${tracked.length} files), ` +
    `prompt ${persona.SYSTEM_PROMPT.length} chars ASCII, bio core matches, fingerprint ${sha.slice(0, 12)}`
)
