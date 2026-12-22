// How Amelia says what a speech voice gets wrong, and how her captions show
// it. Browser-safe (no fs): persona.ts puts the guide in her prompt, and the
// panel uses the caption map.
//
// THE PROBLEM. Nuance offers no phonetic markup — no SSML, lexicon or IPA
// (docs /configure/prompt: "Everything the persona says is spoken aloud") —
// so she is told to WRITE the spoken form ("Coin-lee"), and the voice reads
// what she writes. Her caption is that same text, so it showed "Coin-lee",
// which looks broken (Edwin, 22 Dec 2026).
//
// THE FIX, the chat's email-autolink pattern (lib/inline-markdown.ts): fixed
// at render, from literal strings, never a general pattern. Every respelling
// below maps back to its written word, matched whole-word; a spaced acronym
// ("U X") is joined only when the letters spell one the guide lists. Nothing
// else in a caption is touched — an ordinary "network" or "sidebar" stays.
// What it cannot do: undo a respelling she improvised that is not in this
// list. Those show as she wrote them.
//
// HELD BY check:avatar: every exact respelling in the guide maps back to its
// written word through writtenForm(), the map has no entry the guide lacks,
// and ordinary words pass through unchanged.

/** The guide, in her prompt: written form -> how to write it to be spoken.
 *  Add to it as Edwin hears more; each addition is a new prompt (a review),
 *  and needs a CAPTION entry below if it is an exact respelling. */
export const PRONUNCIATION: readonly (readonly [string, string])[] = [
  ["NTWRK (as in Complex NTWRK)", "Network"],
  ["Coinley", "Coin-lee"],
  ["Meridian", "Muh-rid-ee-un"],
  ["Viafoura", "Vee-uh-for-uh"],
  ["motusbank", "Moe-tus bank"],
  ["Canny", "Can-ee"],
  ["Supabase", "Soo-puh-base"],
  ["shadcn", "shad C N"],
  ["Socrates", "Sock-ruh-teez"],
  // Edwin, 22 Dec 2026: "Lara is pronounced LAH-ruh".
  ["Lara", "Lah-ruh"],
  ["edwinsocrateslara (in his email, LinkedIn and site addresses)", "edwin socrates lah-ruh"],
  ["edwinsocrateslara@gmail.com", "edwin socrates lah-ruh at gmail dot com"],
  ["edwinsocrateslara.com", "edwin socrates lah-ruh dot com"],
  ["VW", "Volkswagen"],
  ["FutureFit", "Future Fit"],
  ["SideBar", "Sidebar"],
  ["SuperCash", "Super Cash"],
  ["Super.com", "Super dot com"],
  ["BMO", "Bee-mo"],
  ["MBNA, RBC, TD", "the letters: M B N A, R B C, T D"],
  ["UI, UX, API, LLM, PM, GTM, KPI, MVP, MCP, SDK, OKR, PDF, ATM", "the letters, for example U X, L L M, P Ms"],
  ["B2B, B2G", "B to B, B to G"],
  ["CSAT", "C-sat"],
  ["WCAG", "W C A G"],
  ["A/B testing", "A B testing"],
  ["GraphQL", "Graph Q L"],
  ["PostgreSQL", "Post-gres Q L"],
  ["SQL", "S Q L"],
  ["Next.js", "Next J S"],
  ["v0", "V zero"],
  ["Vercel", "Ver-sell"],
  ["Hotjar", "Hot jar"],
  ["Useberry", "Use berry"],
  ["Miro", "Mee-roe"],
  ["Jira", "Jee-ruh"],
  ["CLAUDE.md", "Claude M D"],
  ["Malamute", "Mal-uh-mute"],
]

/** Respelling -> written word, for her captions. `exact` entries match only
 *  as written (case and all); the rest match regardless of case. */
export const CAPTION: readonly { spoken: string; written: string; exact?: true }[] = [
  { spoken: "edwin socrates lah-ruh at gmail dot com", written: "edwinsocrateslara@gmail.com" },
  { spoken: "edwin socrates lah-ruh dot com", written: "edwinsocrateslara.com" },
  // Lower case only: "Edwin Socrates Lah-ruh", capitalised, is his name,
  // which the "Lah-ruh" entry below turns back into "Lara".
  { spoken: "edwin socrates lah-ruh", written: "edwinsocrateslara", exact: true },
  { spoken: "Lah-ruh", written: "Lara" },
  // Only with "Complex": a plain "Network" is an English word.
  { spoken: "Complex Network", written: "Complex NTWRK", exact: true },
  { spoken: "Coin-lee", written: "Coinley" },
  { spoken: "Muh-rid-ee-un", written: "Meridian" },
  { spoken: "Vee-uh-for-uh", written: "Viafoura" },
  { spoken: "Moe-tus bank", written: "motusbank" },
  { spoken: "Can-ee", written: "Canny" },
  { spoken: "Soo-puh-base", written: "Supabase" },
  { spoken: "shad C N", written: "shadcn" },
  { spoken: "Sock-ruh-teez", written: "Socrates" },
  { spoken: "Future Fit", written: "FutureFit" },
  { spoken: "Super Cash", written: "SuperCash" },
  { spoken: "Super dot com", written: "Super.com" },
  { spoken: "Bee-mo", written: "BMO" },
  { spoken: "B to B", written: "B2B" },
  { spoken: "B to G", written: "B2G" },
  { spoken: "C-sat", written: "CSAT" },
  { spoken: "A B testing", written: "A/B testing" },
  { spoken: "Graph Q L", written: "GraphQL" },
  { spoken: "Post-gres Q L", written: "PostgreSQL" },
  { spoken: "Next J S", written: "Next.js" },
  { spoken: "V zero", written: "v0" },
  { spoken: "Ver-sell", written: "Vercel" },
  { spoken: "Hot jar", written: "Hotjar" },
  { spoken: "Use berry", written: "Useberry" },
  { spoken: "Mee-roe", written: "Miro" },
  { spoken: "Jee-ruh", written: "Jira" },
  { spoken: "Claude M D", written: "CLAUDE.md" },
  { spoken: "Mal-uh-mute", written: "Malamute" },
]

/** The acronyms the guide has her spell out letter by letter. Spaced
 *  letters are joined back only when they spell one of these. AI is not in
 *  the guide, so "Plan A I said" is left alone. */
export const SPELLED: readonly string[] = ["UI", "UX", "API", "LLM", "PM", "GTM", "KPI", "MVP", "MCP", "SDK", "OKR", "PDF", "ATM", "MBNA", "RBC", "TD", "WCAG", "SQL"]

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const RULES = [...CAPTION]
  .sort((a, b) => b.spoken.length - a.spoken.length)
  .map((r) => ({ re: new RegExp(`(?<![A-Za-z0-9])${escape(r.spoken)}(?![A-Za-z0-9])`, r.exact ? "g" : "gi"), written: r.written }))
const LETTERS = /(?<![A-Za-z0-9])((?:[A-Z] ){1,3}[A-Z])(s?)(?![A-Za-z0-9])/g

/** Her caption as the visitor should read it: respellings back to the
 *  written words. Plain text in, plain text out. */
export function writtenForm(caption: string): string {
  let out = caption
  for (const r of RULES) out = out.replace(r.re, r.written)
  return out.replace(LETTERS, (whole, letters: string, plural: string) => {
    const word = letters.replace(/ /g, "")
    return SPELLED.includes(word) ? word + plural : whole
  })
}
