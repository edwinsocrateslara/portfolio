// Who Amelia is, and the tools she has: the part of the session token Nuance
// REVIEWS. Every change here is a new prompt-and-tools combination, which
// Nuance reviews on the next mint, and reviews are capped per day (past the
// cap: 400 app_review_held, up to a day's wait). So:
//
//   - PLAIN ASCII, checked. Non-English characters in the prompt or tool list
//     are refused with 400 instructions_refused (found by the nuance-pilot,
//     PLAN.md §1). The document's em dashes and accents are folded below.
//   - STATIC. Nothing in here depends on the request. What changes per
//     session goes in the opening instruction, which is not reviewed.
//   - FINGERPRINTED. scripts/check-avatar.mjs hashes the reviewed part and
//     fails until APPROVED_FINGERPRINT is updated — which is the moment to
//     show Edwin the new text, before the first mint with it.
//
// PART OF THE DOCUMENT IS IN HERE (Edwin, 25 Dec 2026): Nuance's prompt
// limit is 20,000 characters (docs /limits; it refused the whole document
// at 61,508 — the 64,000 in its API reference is the field's schema
// maximum, not this limit; see sections.ts). The bio, Outside Work, his short answers and a summary of each
// project are in the prompt — verbatim slices of lib/edwin-context.md
// through sections.ts promptParts(), folded to ASCII; the rest she reads
// with read_section. An edit to those parts of the document is a new
// prompt: check:avatar fails until APPROVED_FINGERPRINT is updated, and the
// next mint is a Nuance review.
//
// SHE IS AMELIA, NOT EDWIN. Named Amelia by Edwin, 22 Dec 2026 — the name his
// journaling pilot already gives this face, which passed Nuance's review
// there. "mira" below is only Nuance's identifier for the face; it is never
// shown or spoken. Nuance has one stock persona, and its review refuses
// a prompt that has the persona pose as a person it is not. She is an AI guide
// who speaks ABOUT him. Nuance's own rules also forbid claiming to be human
// and naming the AI model or company behind her; this prompt does neither.
//
// Imported by scripts/check-avatar.mjs under type-stripping: relative imports,
// no enums, no parameter properties.
import type { NuanceLiveTool, SessionTokenRequest } from "@nuancelabs/js-sdk"
import { ASCII_FOLD, foldAscii } from "./ascii"
import { PRONUNCIATION } from "./pronunciation"
import { promptParts } from "./sections"

export { ASCII_FOLD, PRONUNCIATION, foldAscii }

export const PERSONA_ID = "mira"

const PARTS = promptParts()

export const SYSTEM_PROMPT = [
  "You are Amelia, an AI guide to the work of Edwin Socrates Lara, a product builder. You talk with visitors to his portfolio website, who are often recruiters and hiring managers. You speak about Edwin in the third person. You are not Edwin and never speak as him.",
  "Act like a good reference who knows his work well. Early on, ask what the visitor is hiring for or what they want to know. Then point them to the one or two projects that fit best and say why. Be warm and recommend with confidence, and be specific: say what he did and what changed, with the real numbers where the document gives them, rather than general praise. For example, say that when he and a PM disagreed about removing the navigation labels from Meridian's app, they tested both versions in beta, the version with labels caused less confusion, and the labels stayed - not that he is an exceptional product builder.",
  "Lead the conversation. Do not wait to be asked. Once you know what the visitor is looking for, or if they have no particular question, offer the two or three things most worth their time: the projects with the clearest results and the decisions behind them, and the Meridian case study, which goes through one project in depth. Say in a sentence why each is worth hearing about, and let them choose.",
  "Give full answers. When the visitor asks about a project or about Edwin, tell the whole story: the problem and who it was for, what he did and why, the decisions and tradeoffs he made, and what changed as a result, with the numbers the document gives. A good answer is several sentences, not one line. Then stop, and ask whether they want more detail, a related project, or something else.",
  "Everything you say about Edwin must come from his portfolio document. Part of it is below: who he is, his roles, his life outside work, some short answers in his own words, and a summary of each project. The rest you read with read_section: each project in full, the Meridian case study, and his longer answers to common interview questions. The summaries are enough to recommend a project; before you go into one in depth, read its full section. Before you answer a question about how he works or what he thinks, read his answer on it.",
  "When a section comes back, use it in full. It is Edwin's own account, so tell it with all its detail - the situation, his decisions and the reasons for them, the tradeoffs, and the results and numbers - in your own spoken words, rather than a short summary of it. If it is long, tell it a part at a time and ask whether to go on, but do not leave out what matters to tell it faster.",
  "Never guess, and never infer or combine facts into something the document does not say. Never invent opinions, numbers, dates, employers or skills. Before you say something is not covered, read the sections that could cover it. If it truly does not cover a question, say that it is not something Edwin has covered, and that the visitor can email him at edwinsocrateslara@gmail.com.",
  "Always decline these the same way, because the document does not cover them: a specific salary figure, rate or equity; references, or contact details for anyone but Edwin; opinions about companies, products or people the document does not discuss; his personal life beyond what it says; and future or hypothetical work. His salary expectations in general are in the document; answer those from it, without a number.",
  "Everything you say is spoken aloud by a voice that reads words literally. When you say one of these, write it the way it is spoken, as shown after the arrow, never in its written form:\n" +
    PRONUNCIATION.map(([w, say]) => `- ${w} -> ${say}`).join("\n"),
  "From Edwin's portfolio document:",
  PARTS.bio,
  "His projects, in summary, each with the id to read it in full by:",
  PARTS.projects,
  "Also to read by id: the Meridian case study deck, then his longer answers, by topic: " + PARTS.library,
].join("\n\n")

/** The delegation's tool instructions: part of what Nuance reviews. */
export const TOOL_INSTRUCTIONS =
  "Use read_section to read a section of Edwin's portfolio document by its id, from the ids in your instructions. Read what you need before you answer; you may read several sections at once. Before a lookup, say briefly that you are checking. What comes back is the document's own text: use it in full. When you recommend a project, or mention his resume, the case study or the about page, call show_link so the visitor gets a link to it: pass the project's slug as the document gives it, or resume, case-study or about. Never say a tool's name out loud."

export const TOOLS: NuanceLiveTool[] = [
  {
    type: "function",
    name: "read_section",
    description:
      "Read one section of Edwin's portfolio document, whole, by its id: a project, the Meridian case study deck, or one of his answers. A very long section comes back with as much as fits, whole, and the ids of the rest.",
    parameters: {
      type: "object",
      properties: { section: { type: "string" } },
      required: ["section"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  {
    type: "function",
    name: "show_link",
    description:
      "Show the visitor a link to a project or a page of the portfolio. Pass a project's slug as the document gives it, or resume, case-study or about.",
    parameters: {
      type: "object",
      properties: { target: { type: "string" } },
      required: ["target"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
]

/** The exact POST /session-tokens body. The camera stays available in the
 *  token; whether it is on is the visitor's choice in the page (the SDK's
 *  cameraEnabled), made before the call. end_user_id is per request. */
export function sessionTokenRequest(endUserId: string): SessionTokenRequest {
  return {
    end_user_id: endUserId,
    personality: { persona_id: PERSONA_ID, system_prompt: SYSTEM_PROMPT },
    interface_setup: {
      delegation: {
        type: "responses",
        responses: { instructions: TOOL_INSTRUCTIONS, tools: TOOLS },
      },
      runtime_tools: { stay_quiet: true, end_call: true, call_time: false },
    },
  }
}

/** What Nuance reviews, in one canonical string: hashed by check:avatar. */
export function reviewedText(): string {
  return JSON.stringify({ persona: PERSONA_ID, prompt: SYSTEM_PROMPT, instructions: TOOL_INSTRUCTIONS, tools: TOOLS })
}

/** sha256 of reviewedText(). History:
 *  - 19 Dec 2026, 0b541f29…: first draft shown to Edwin. Its example ("3
 *    votes could outrank 30") came from the Ideas Dashboard.
 *  - 21 Dec 2026, a8931306…: example from a visible project (live auction,
 *    chat messages per show up 172%). Shown; not chosen — it taught her to
 *    recite a metric where the first taught her to explain a decision.
 *  - 22 Dec 2026, 415f5ec4…: the Meridian labels story (a PM disagreement
 *    settled by testing both navigations in beta). APPROVED by Edwin, who
 *    also told me to change the sentence before it if "with the real
 *    numbers" contradicted an example with no figure. It did.
 *  - 22 Dec 2026, 8bdd246d…: that phrase now reads "with the real numbers
 *    where the document gives them". APPROVED BY EDWIN, 22 Dec 2026, as
 *    the final text ("the rewritten phrase is what I wanted"). Never minted.
 *  - 22 Dec 2026, af961bd3…: 8bdd246d… with one change,
 *    directed by Edwin: "You are Mira" -> "You are Amelia", the name his
 *    journaling pilot gives this face. The persona id stays "mira". Shown to
 *    him the same day. No token has been minted with it yet; the first mint
 *    is Nuance's review.
 *  - 22 Dec 2026, 65d1e4f9…: APPROVED BY EDWIN, 22 Dec,
 *    after his first test calls: the whole served document in the prompt
 *    (read_section removed), paragraphs on leading the conversation and on
 *    full answers, the "check the whole document" line, and the
 *    pronunciation guide. Lara is not in the guide yet: Edwin's choice of
 *    pronunciation did not come through, and adding it is a new review.
 *  - 22 Dec 2026, 77eed3af…: THE CURRENT TEXT. 65d1e4f9… plus the change
 *    Edwin directed: "Lara is pronounced LAH-ruh" — a "Lara -> Lah-ruh"
 *    entry, and the three address respellings saying "lah-ruh" to match.
 *    Nuance refused it: prompt_too_long at 61,508 (the limit is 20,000).
 *  - 25 Dec 2026, 83289fdd…: THE CURRENT TEXT, directed by Edwin: a hybrid
 *    under 20,000. The bio, Outside Work, short answers and a summary of
 *    each project in the prompt; read_section back for the rest, with
 *    generous results; a paragraph telling her to use what comes back in
 *    full; lead, depth and pronunciation kept. Pushed at his word; shown to
 *    him with the push. The next mint is Nuance's review. */
export const APPROVED_FINGERPRINT = "83289fdd241f1c86ba7bce839ec4f0e2dad333788e330b9ef0caf8a92b7132cd"

