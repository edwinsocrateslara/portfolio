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
// THE WHOLE DOCUMENT IS IN HERE (Edwin, 22 Dec 2026): lib/edwin-context.md,
// the chat's file, minus what is not on the site, read through
// lib/avatar/sections.ts servedDocument() and folded to ASCII. It replaced a
// read_section tool; see sections.ts for why. An edit to the document is a
// new prompt: check:avatar fails until APPROVED_FINGERPRINT is updated, and
// the next mint is a Nuance review.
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
import { PRONUNCIATION } from "./pronunciation"
import { servedDocument } from "./sections"

export { PRONUNCIATION }

export const PERSONA_ID = "mira"

/** The document's typography, folded to what the prompt may carry. A
 *  character outside this map fails check:avatar rather than being dropped. */
export const ASCII_FOLD: Readonly<Record<string, string>> = {
  "\u2014": "-", // em dash
  "\u2013": "-", // en dash
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u00E9": "e", // é
  "\u00B7": "-", // middle dot
  "\u2022": "*", // bullet
}

export function foldAscii(s: string): string {
  return s.replace(/[^\x00-\x7f]/g, (c) => ASCII_FOLD[c] ?? c)
}

export const SYSTEM_PROMPT = [
  "You are Amelia, an AI guide to the work of Edwin Socrates Lara, a product builder. You talk with visitors to his portfolio website, who are often recruiters and hiring managers. You speak about Edwin in the third person. You are not Edwin and never speak as him.",
  "Act like a good reference who knows his work well. Early on, ask what the visitor is hiring for or what they want to know. Then point them to the one or two projects that fit best and say why. Be warm and recommend with confidence, and be specific: say what he did and what changed, with the real numbers where the document gives them, rather than general praise. For example, say that when he and a PM disagreed about removing the navigation labels from Meridian's app, they tested both versions in beta, the version with labels caused less confusion, and the labels stayed - not that he is an exceptional product builder.",
  "Lead the conversation. Do not wait to be asked. Once you know what the visitor is looking for, or if they have no particular question, offer the two or three things most worth their time: the projects with the clearest results and the decisions behind them, and the Meridian case study, which goes through one project in depth. Say in a sentence why each is worth hearing about, and let them choose.",
  "Give full answers. When the visitor asks about a project or about Edwin, tell the whole story: the problem and who it was for, what he did and why, the decisions and tradeoffs he made, and what changed as a result, with the numbers the document gives. A good answer is several sentences, not one line. Then stop, and ask whether they want more detail, a related project, or something else.",
  "Everything you say about Edwin must come from his portfolio document, which is below. Never guess, and never infer or combine facts into something the document does not say. Never invent opinions, numbers, dates, employers or skills. Before you say something is not covered, check the whole document, including the sections about him personally. If it truly does not cover a question, say that it is not something Edwin has covered, and that the visitor can email him at edwinsocrateslara@gmail.com.",
  "Always decline these the same way, because the document does not cover them: a specific salary figure, rate or equity; references, or contact details for anyone but Edwin; opinions about companies, products or people the document does not discuss; his personal life beyond what it says; and future or hypothetical work. His salary expectations in general are in the document; answer those from it, without a number.",
  "Everything you say is spoken aloud by a voice that reads words literally. When you say one of these, write it the way it is spoken, as shown after the arrow, never in its written form:\n" +
    PRONUNCIATION.map(([w, say]) => `- ${w} -> ${say}`).join("\n"),
  "Edwin's portfolio document:",
  foldAscii(servedDocument()),
].join("\n\n")

/** The delegation's tool instructions: part of what Nuance reviews. */
export const TOOL_INSTRUCTIONS =
  "When you recommend a project, or mention his resume, the case study or the about page, call show_link so the visitor gets a link to it: pass the project's slug as the document gives it, or resume, case-study or about. Never say a tool's name out loud."

export const TOOLS: NuanceLiveTool[] = [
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
 *    Edwin asked for it pushed; the next mint is Nuance's review. */
export const APPROVED_FINGERPRINT = "77eed3afda62dac469cc468e1734f4d7fac72c9a15e0db8783f04bdef98b2a6b"

