// The voice avatar's grounding: Amelia knows Edwin from lib/edwin-context.md —
// the chat's file — and from nothing else.
//
// WHAT THIS ASSERTS, each because the failure it catches would be silent:
//
//   1. ONE SOURCE OF TRUTH. She knows lib/edwin-context.md, read on the
//      same path the chat route reads — not a copy, an export or a cache
//      file. Part of it is in her prompt and the rest she reads with
//      read_section (Edwin, 25 Dec 2026: Nuance's prompt limit is 20,000).
//      Checked three ways, because any one alone can be fooled:
//        a) the path: sections.ts reads the file with the chat route's call,
//           persona.ts builds the prompt from it, and the tool route and the
//           panel's relay answer read_section from it;
//        b) the behaviour: against the live file minus its exclusions —
//           computed here independently — every piece of the prompt is a
//           verbatim slice; the bio sections, Outside Work and the short
//           answers are in it whole; every project has a summary with its
//           impacts and its id; every other section is named by id; and
//           every section reads back whole, under Nuance's 24,000;
//        c) the absence of a copy: no other file in the repo carries a long
//           run of the document's own text (the generated regions' SOURCES —
//           voice.md, projects.ts and the like — are where those runs come
//           from, so they are the exceptions, and lib/avatar/ is not one).
//   2. THE PROMPT IS WHAT NUANCE WILL TAKE. Plain ASCII (non-English
//      characters are refused with instructions_refused), and inside each
//      of Nuance's size limits as docs.nuancelabs.ai/limits gives them
//      (checked live 25 Dec 2026) — the prompt 20,000, not the 64,000 its
//      API reference shows as the field's schema maximum. And the
//      instructions keep the lead, depth and use-it-in-full paragraphs.
//   4. THE REVIEWED TEXT IS FINGERPRINTED. Any change to the prompt, the tool
//      instructions or the tools fails until APPROVED_FINGERPRINT is updated:
//      the moment to show Edwin the new text, before a token is minted with it.
//   6. NOTHING OFF THE SITE REACHES HER (Edwin, 21 Dec 2026). The blocks in
//      lib/avatar/exclusions.ts are cut out before the document is split:
//      each excluded heading matches exactly one line; nothing in the prompt
//      or tools carries a word that identifies the Ideas Dashboard; those words DO occur in the raw file (so the check
//      is not vacuous); every other heading is still served; and every
//      off-rail project is on the excluded-slug list.
//   5. NOTHING IN THE DOCUMENT READS AS A PHONE NUMBER. Nuance ends a call
//      when a tool result carries one; whether its prompt is screened the
//      same way is not documented, so no section may look like one.
//
//   node --import ./scripts/ts-extensionless.mjs scripts/check-avatar.mjs
import { existsSync, readFileSync, readdirSync, statSync } from "fs"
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
const personaSrc = readFileSync("lib/avatar/persona.ts", "utf8")
check(/const PARTS = promptParts\(\)/.test(personaSrc) && /from "\.\/sections"/.test(personaSrc), "persona.ts does not build the prompt from sections.ts promptParts()")
const toolRoute = existsSync("app/api/avatar/tool/route.ts") ? readFileSync("app/api/avatar/tool/route.ts", "utf8") : ""
check(/json\(\{ output: readSection\(body\.arguments\) \}\)/.test(toolRoute), "the tool route does not answer read_section through sections.ts readSection")
check(/if \(!avatarEnabled\(\)\) return notFound\(\)/.test(toolRoute) && /rateLimit\(`avatar-tool:/.test(toolRoute), "the tool route is not behind the flag and the rate limit")
const panelRelay = readFileSync("components/avatar/avatar-panel.tsx", "utf8")
check(/call\.name === "read_section"[\s\S]{0,400}fetch\("\/api\/avatar\/tool"/.test(panelRelay) && /output = \(\(await res\.json\(\)\) as \{ output: ToolOutput \}\)\.output/.test(panelRelay), "the panel does not relay read_section to /api/avatar/tool and pass its output on as it comes")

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
for (const s of live) check(servedFile.includes(s.text), `section ${s.id}: not a slice of the live file (minus its exclusions)`)
// What the prompt carries (Edwin, 25 Dec 2026), checked against the served
// file folded to ASCII, not against promptParts' own idea of it.
const servedFolded = persona.foldAscii(servedFile.trim())
const P = persona.SYSTEM_PROMPT
const once = (text) => P.split(text).length === 2
check(servedFolded.length > 40_000, `the served document is ${servedFolded.length} chars — far less than the file; something cut it`)
const byId = Object.fromEntries(live.map((s) => [s.id, s]))
for (const id of sections.PROMPT_WHOLE) {
  check(!!byId[id], `PROMPT_WHOLE names ${id}, which is not a section`)
  if (byId[id]) check(once(persona.foldAscii(byId[id].text)), `section ${id} is not in her prompt whole, exactly once`)
}
check(P.includes("### Outside Work") && sections.PROMPT_WHOLE.includes("outside-work"), "§ Outside Work is not in her prompt (the 22 Dec bug)")
check(["who-edwin-is", "work-history-chronological", "additional-roles-not-in-portfolio-case-studies", "education"].every((id) => sections.PROMPT_WHOLE.includes(id)), "a bio section left the prompt")
const kidsOf = (parent) => live.filter((c) => c.level === parent.level + 1 && parent.text.includes(c.text))
const answers = kidsOf(byId["in-his-own-words"])
check(answers.length >= 30, `only ${answers.length} answers under In His Own Words`)
const projectSecs = kidsOf(byId.projects)
check(projectSecs.length >= 7, `only ${projectSecs.length} projects`)
// Every project: a summary in the prompt whose every paragraph is a slice of
// the served file, with its impacts where it has them, and its id.
for (const p of projectSecs) {
  const summary = persona.foldAscii(sections.projectSummary(p))
  const paras = summary.split(/\n\n+/)
  for (const para of paras) check(servedFolded.includes(para), `project ${p.id}: summary paragraph is not a slice of the file: ${para.slice(0, 60)}`)
  check(once(summary), `project ${p.id}: its summary is not in her prompt, exactly once`)
  check(paras.length >= 3 && paras[0].startsWith("### "), `project ${p.id}: its summary is ${paras.length} paragraphs, without its heading`)
  if (/\*\*Key impacts:\*\*/.test(p.text)) check(paras.some((x) => x.startsWith("**Key impacts:**")), `project ${p.id}: its impacts are not in its summary`)
  check(P.includes(`(Full section: ${p.id})`), `project ${p.id}: her prompt does not give the id to read it by`)
  check(summary.length < p.text.length * 0.8, `project ${p.id}: its "summary" is most of the section`)
}
// Short answers whole; every longer one named by id.
for (const a of answers) {
  if (a.text.length <= sections.SHORT_ANSWER_CHARS) check(once(persona.foldAscii(a.text)), `short answer ${a.id} is not in her prompt whole`)
  else {
    check(new RegExp(`(^|[ ,])${a.id}(,|$|\\n)`, "m").test(P), `answer ${a.id} is not named in her prompt — she cannot know to read it`)
    check(!P.includes(persona.foldAscii(a.text)), `long answer ${a.id} is in her prompt whole — over budget by design`)
  }
}
check(/\bcase-study-deck-meridian-motusbank\b/.test(P), "the case-study deck is not named in her prompt")
// Every leaf section is either in the prompt (its body) or named by id.
for (const s of live.filter((x) => kidsOf(x).length === 0)) {
  const body = persona.foldAscii(s.text.split("\n").slice(1).join("\n").trim())
  check(P.includes(body) || new RegExp(`\\b${s.id}\\b`).test(P), `section ${s.id}: neither in her prompt nor named in it`)
}
// Every section reads back: whole when it fits; otherwise whole parts and
// the ids of the rest. Plain text, under the cap and Nuance's 24,000, ASCII.
const readsOf = []
for (const s of live) {
  const r = sections.readSection({ section: s.id })
  readsOf.push(r)
  check(typeof r === "string", `read_section(${s.id}) is not text: ${JSON.stringify(r).slice(0, 80)}`)
  if (typeof r !== "string") continue
  check(r.length <= sections.RESULT_MAX_CHARS && r.length <= 24_000, `read_section(${s.id}) is ${r.length} chars, over ${Math.min(sections.RESULT_MAX_CHARS, 24_000)} (Nuance's limit is 24,000)`)
  check(!/[^\x00-\x7f]/.test(r), `read_section(${s.id}) is not ASCII`)
  const folded = persona.foldAscii(s.text)
  if (folded.length <= sections.RESULT_MAX_CHARS) check(r === folded, `read_section(${s.id}) is not the section whole`)
  else {
    // Each part is in it whole, or named to read, or stepped into: then
    // each of ITS parts is, the same way. Nothing is silently dropped.
    const named = (id) => new RegExp(`read by id: [^\\]]*\\b${id}\\b`).test(r)
    const covered = (k) => r.includes(persona.foldAscii(k.text)) || named(k.id) || (kidsOf(k).length > 0 && kidsOf(k).every(covered))
    for (const k of kidsOf(s)) check(covered(k), `read_section(${s.id}): ${k.id} is neither in it whole, nor named to read, nor covered part by part`)
    check(r.length >= sections.RESULT_MAX_CHARS * 0.7, `read_section(${s.id}) sends ${r.length} chars of a long section — not generous`)
  }
}
check(sections.RESULT_MAX_CHARS === 24_000, `RESULT_MAX_CHARS ${sections.RESULT_MAX_CHARS}: as generous as Nuance allows is its 24,000`)
const nope = sections.readSection({ section: "../../etc/passwd" })
check(typeof nope === "object" && /No section/.test(nope.error?.message ?? ""), "read_section answers an unknown id with something other than an error")
check(sections.readSection({ section: "Outside Work" }) === persona.foldAscii(byId["outside-work"].text), "read_section does not find a section by its title")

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
for (const re of exclusions.AMELIA_DENIED) {
  const m = persona.SYSTEM_PROMPT.match(re)
  check(!m, `her prompt carries "${m?.[0]}" — the Ideas Dashboard is reachable`)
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
for (const r of readsOf) {
  const m = exclusions.AMELIA_DENIED.map((re) => (typeof r === "string" ? r.match(re) : null)).find(Boolean)
  check(!m, `a read_section result carries "${m?.[0]}" — the Ideas Dashboard is reachable`)
}

// ── 2. What Nuance will take ──────────────────────────────────────────────
const nonAscii = (s) => [...new Set([...s].filter((c) => c.charCodeAt(0) > 127))]
const reviewed = persona.reviewedText()
check(nonAscii(reviewed).length === 0, `non-ASCII in the reviewed text: ${nonAscii(reviewed).join(" ")}`)
// Nuance's size limits, as docs.nuancelabs.ai/limits gives them (checked
// live 25 Dec 2026, after it refused 61,508 with prompt_too_long). Its API
// reference and openapi.json still show system_prompt "Length 1 to 64000":
// the field's schema maximum, not the limit that refuses a prompt.
check(persona.SYSTEM_PROMPT.length <= 20_000, `system prompt is ${persona.SYSTEM_PROMPT.length} chars, over Nuance's 20,000`)
check(persona.TOOL_INSTRUCTIONS.length <= 65_536, `tool instructions are ${persona.TOOL_INSTRUCTIONS.length} chars, over 65,536`)
check(persona.TOOLS.length <= 16, `${persona.TOOLS.length} tools; Nuance runs 16`)
for (const t of persona.TOOLS) {
  check(JSON.stringify(t.parameters).length <= 16_000, `tool ${t.name}: parameters over 16,000 as compact JSON`)
  check(JSON.stringify(t.annotations ?? {}).length <= 2_000, `tool ${t.name}: annotations over 2,000 as compact JSON`)
}
{
  const copyMod = await import("../lib/avatar/copy.ts")
  check(copyMod.OPENING_INSTRUCTION.length <= 2_000, `the opening instruction (a response.create's instructions) is ${copyMod.OPENING_INSTRUCTION.length} chars, over 2,000`)
}
const reviewedSize = persona.SYSTEM_PROMPT.length + persona.TOOL_INSTRUCTIONS.length + JSON.stringify(persona.TOOLS).length
// The instructions Edwin asked to keep, and to use what comes back in full.
check(P.includes("Lead the conversation. Do not wait to be asked."), "the lead paragraph is gone")
check(P.includes("Give full answers.") && P.includes("A good answer is several sentences, not one line."), "the depth paragraph is gone")
check(P.includes("When a section comes back, use it in full.") && /rather than a short summary of it/.test(P), "her prompt does not tell her to use what comes back in full")
check(/use it in full/.test(persona.TOOL_INSTRUCTIONS) && /Use read_section/.test(persona.TOOL_INSTRUCTIONS), "the tool instructions do not say how to read, and to use it in full")
check(/before you go into one in depth, read its full section/.test(P), "her prompt does not send her to the full section before going deep")
for (const t of persona.TOOLS) {
  check((t.description ?? "").length <= 2_000, `tool ${t.name}: description over 2,000`)
  check(/^[A-Za-z0-9_-]{1,64}$/.test(t.name), `tool ${t.name}: name Nuance would refuse`)
  // Only the schema keywords Nuance's docs show (the pilot's rule).
  const keys = JSON.stringify(t.parameters).match(/"([a-zA-Z_]+)":/g)?.map((k) => k.slice(1, -2)) ?? []
  const allowed = new Set(["type", "properties", "required", "target", "section"])
  const odd = keys.filter((k) => !allowed.has(k))
  check(odd.length === 0, `tool ${t.name}: schema keywords Nuance does not document: ${odd.join(", ")}`)
}
check(persona.TOOLS.map((t) => t.name).sort().join() === "read_section,show_link", "the tool list changed")
// Every respelling in the guide is ASCII and names a word the prompt or the
// document actually uses (a guide entry for nothing is noise in a review).
for (const [w, say] of persona.PRONUNCIATION) check(nonAscii(w + say).length === 0 && w.length > 0 && say.length > 0, `pronunciation entry ${w}: empty or not ASCII`)
check(persona.PRONUNCIATION.length >= 10 && ["NTWRK", "Coinley", "Meridian", "Viafoura", "motusbank", "Canny", "Supabase", "shadcn", "Socrates", "edwinsocrateslara"].every((w) => persona.PRONUNCIATION.some(([k]) => k.includes(w))), "the pronunciation guide lost one of Edwin's ten words")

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
  const call = panel.slice(panel.indexOf("{inWindow && ("))
  const side = call.indexOf('className="avatar-side"'), frame = call.indexOf('className="avatar-video-frame"')
  const uses = [...call.matchAll(/\{AI_DISCLOSURE\}/g)].map((m) => m.index)
  check(panel.includes("{inWindow && (") && uses.length === 1, `the call view renders {AI_DISCLOSURE} ${uses.length} times, not once`)
  check(uses.length === 1 && side > 0 && uses[0] > side && uses[0] < call.indexOf('className="avatar-footer"'), "the in-call disclosure is not in the side column beside her video")
  check(frame > 0 && side > frame, "the side column no longer follows the video frame — the disclosure's place is unchecked")
  check(!/Amelia is an AI|not Edwin/.test(panel.replace(/\{\/\*[\s\S]*?\*\/\}|\/\/.*$/gm, "")), "the panel writes the disclosure out instead of using AI_DISCLOSURE")
  check(panel.includes("{PRIVACY_NOTICE}"), "the full privacy notice is not rendered anywhere")
  // The visitor cookie (app/api/avatar/session/route.ts) is told in the full
  // notice, not the panel line (Edwin, 22 Dec 2026).
  check(/a cookie holding a random ID, used for the daily limit and sent to Nuance Labs to tell callers apart\./.test(copy.PRIVACY_NOTICE), "the full notice does not mention the visitor cookie")
  check(!/cookie/i.test(copy.NOTICE_LINE), "the panel line mentions the cookie; it belongs in the full notice")
  // The one line where the paragraph was (Edwin, 22 Dec 2026): before Start,
  // naming the third party, with the full text behind its link.
  check(/Nuance Labs/.test(copy.NOTICE_LINE), "NOTICE_LINE no longer names Nuance Labs — the visitor is not told who gets their voice")
  check(/\bAI\b/.test(copy.RESTING_LINE), "the resting line no longer says she is an AI (§4.4(b)(i))")
  const consent = call.slice(call.indexOf('state === "consent" && ('))
  check(call.includes('state === "consent" && (') && /\{NOTICE_LINE\}/.test(consent.slice(0, 600)), "the call window does not show NOTICE_LINE before Start")
  check(/\{details && <p[^>]*>\{PRIVACY_NOTICE\}/.test(consent.slice(0, 1200)), "the full notice is not behind the notice line's link")
  // Dismissing needs somewhere to remember it: the panel may read storage
  // (the fake's test switches) but never write it.
  check(!/(session|local)Storage\.setItem/.test(panel) && !("dismiss" in copy.LABELS), "the panel can be dismissed again — Edwin: it is always there")
}

// ── 8. Her captions read as written (Edwin, 22 Dec 2026) ─────────────────
{
  const pr = await import("../lib/avatar/pronunciation.ts")
  check(persona.PRONUNCIATION === pr.PRONUNCIATION, "persona.ts does not take the guide from lib/avatar/pronunciation.ts")
  const guideSpoken = new Set(pr.PRONUNCIATION.map(([, say]) => say))
  for (const c of pr.CAPTION) {
    check(pr.writtenForm(c.spoken) === c.written, `caption: "${c.spoken}" shows as "${pr.writtenForm(c.spoken)}", not "${c.written}"`)
    const inGuide = guideSpoken.has(c.spoken) || [...guideSpoken].some((g) => g.includes(c.spoken)) || c.spoken === "Complex Network"
    check(inGuide, `caption map has "${c.spoken}", which the guide never asks her to say`)
  }
  // Every exact respelling in the guide comes back as written. "the letters"
  // entries are checked through SPELLED.
  for (const [w, say] of pr.PRONUNCIATION) {
    if (say.startsWith("the letters")) continue
    const shown = pr.writtenForm(say)
    if (["Volkswagen", "Sidebar", "Network"].includes(say)) continue // real words, shown as spoken
    check(shown !== say, `guide entry ${w}: "${say}" would show in her caption as respelled`)
  }
  for (const a of pr.SPELLED) {
    const spaced = a.split("").join(" ")
    check(pr.writtenForm(`the ${spaced} work`) === `the ${a} work`, `caption: "${spaced}" is not joined back to ${a}`)
  }
  for (const plain of ["Edwin Socrates Lara", "a network and a sidebar", "Plan A I said", "Volkswagen", "I think so"]) {
    check(pr.writtenForm(plain) === plain, `caption: ordinary text "${plain}" was changed to "${pr.writtenForm(plain)}"`)
  }
  const panel = readFileSync(join("components", "avatar", "avatar-panel.tsx"), "utf8")
  check(/\{writtenForm\(caption/.test(panel) && !/\{caption\.trim\(\)\}/.test(panel), "the panel shows her caption without writtenForm()")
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
  `check:avatar — PASS, ${ran} checks: lib/edwin-context.md in her prompt in part and every section readable whole (${live.length} sections, no copy in ${tracked.length} files), ` +
    `prompt ${persona.SYSTEM_PROMPT.length} chars ASCII (reviewed ${reviewedSize}), fingerprint ${sha.slice(0, 12)}`
)
