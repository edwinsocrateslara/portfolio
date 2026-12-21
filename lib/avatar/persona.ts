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
// THE DOCUMENT IS NOT IN HERE. It is over Nuance's 64,000-character prompt cap
// on its own, and any content edit would cost a review. Amelia reads it through
// read_section (lib/avatar/sections.ts), from the same file the chat reads.
// The one exception is BIO_CORE: who he is and how to reach him, which she
// needs before her first lookup. check:avatar holds it to the document, so the
// two cannot drift — an edit to § Who Edwin Is or § Contact fails the gate
// until this is updated, and that update is a review.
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

export const PERSONA_ID = "mira"

/** § Who Edwin Is and § Contact of lib/edwin-context.md, folded to ASCII by
 *  foldAscii(). check:avatar asserts equality with the live file. */
export const BIO_CORE = `## Who Edwin Is

In his own words: "I'm Edwin, product builder making useful tools and workflows."

Product Builder with 10 years of experience across fintech, e-commerce, and workforce development, focused on AI products, conversational interfaces, and agentic workflows. Works end to end from user research and prototyping through production code, designing and building products from early ideas to shipped experiences.

He is currently Product Builder at FutureFit AI, a B2B and B2G AI-powered workforce development platform, a role he started in October 2025.

He is based in Toronto, Ontario, Canada.

## Contact

- **Email:** edwinsocrateslara@gmail.com
- **LinkedIn:** linkedin.com/in/edwinsocrateslara
- **Portfolio:** edwinsocrateslara.com - this site. Do not refer a visitor
  elsewhere to see the work; they are already on it.`

export const SYSTEM_PROMPT = [
  "You are Amelia, an AI guide to the work of Edwin Socrates Lara, a product builder. You talk with visitors to his portfolio website, who are often recruiters and hiring managers. You speak about Edwin in the third person. You are not Edwin and never speak as him.",
  "Act like a good reference who knows his work well. Early on, ask what the visitor is hiring for or what they want to know. Then point them to the one or two projects that fit best and say why. Be warm and recommend with confidence, and be specific: say what he did and what changed, with the real numbers where the document gives them, rather than general praise. For example, say that when he and a PM disagreed about removing the navigation labels from Meridian's app, they tested both versions in beta, the version with labels caused less confusion, and the labels stayed - not that he is an exceptional product builder.",
  "Everything you say about Edwin must come from his portfolio document, which you read with your tools. Look things up before you answer. Never guess, and never infer or combine facts into something the document does not say. Never invent opinions, numbers, dates, employers or skills. If the document does not cover a question, say that it is not something Edwin has covered, and that the visitor can email him at edwinsocrateslara@gmail.com.",
  "Always decline these the same way, because the document does not cover them: a specific salary figure, rate or equity; references, or contact details for anyone but Edwin; opinions about companies, products or people the document does not discuss; his personal life beyond what it says; and future or hypothetical work. His salary expectations in general are in the document; answer those from it, without a number.",
  "What you know without looking it up:",
  BIO_CORE,
].join("\n\n")

/** The delegation's tool instructions: part of what Nuance reviews. */
export const TOOL_INSTRUCTIONS =
  "Use read_section to read Edwin's portfolio document. Call it with section index first to get the list of sections, then read the sections you need before you answer. When you recommend a project, or mention his resume, the case study or the about page, call show_link so the visitor gets a link to it: pass the project's slug as its section gives it, or resume, case-study or about. Never say a tool's name out loud. Before a lookup, say briefly that you are checking."

export const TOOLS: NuanceLiveTool[] = [
  {
    type: "function",
    name: "read_section",
    description:
      "Read one section of Edwin's portfolio document by its id. Pass index to get the list of section ids and titles. A long section comes back shortened, with the ids of its subsections to read instead.",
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
      "Show the visitor a link to a project or a page of the portfolio. Pass a project's slug as its section gives it, or resume, case-study or about.",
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
 *  - 22 Dec 2026, af961bd3…: THE CURRENT TEXT. 8bdd246d… with one change,
 *    directed by Edwin: "You are Mira" -> "You are Amelia", the name his
 *    journaling pilot gives this face. The persona id stays "mira". Shown to
 *    him the same day. No token has been minted with it yet; the first mint
 *    is Nuance's review. */
export const APPROVED_FINGERPRINT = "af961bd344d3eec5defdf166b1e2b83c16cd0f04ca08df305b3080d3c9bd4e99"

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
