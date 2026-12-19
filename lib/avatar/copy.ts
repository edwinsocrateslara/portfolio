// Every word the voice panel shows, in one place.
//
// ── NOT voice.md, ON PURPOSE ──────────────────────────────────────────────
// voice.md is "Edwin's own words": the source the chat's answers are checked
// against, character for character, by check:voice. This is the SITE talking
// about a third-party service — the same register as the composer's
// "Ask anything..." placeholder, which lives in app-shell.tsx and not in
// voice.md. None of it says anything about Edwin's work, so none of it is a
// claim check:voice could hold to a source.
//
// ── DRAFTS AWAITING EDWIN ─────────────────────────────────────────────────
// RESTING_LINE, PRIVACY_NOTICE and CRISIS_LINE were drafted, not decided.
// They ship behind AVATAR_PANEL (off), and are replaced or approved before it
// is turned on. The labels below them are proposals in the same state.

/** DRAFT. The one line at rest, beside the panel's open control. Has to say
 *  it is an AI before anyone interacts: Nuance API Developer Agreement
 *  §4.4(b)(i). */
export const RESTING_LINE = "Ask Mira, an AI guide to Edwin's work, which projects fit your role."

/** DRAFT. Shown after the first click, before anything is sent anywhere.
 *  Facts behind it: Nuance keeps conversation content up to 30 days
 *  (Developer Agreement §5.3); transcripts here are kept 90 days
 *  (lib/avatar/caps.ts transcriptDays); a session is 170 s. */
export const PRIVACY_NOTICE =
  "Mira is an AI, not Edwin. When you start, your voice — and your camera, if you turn it on — goes to Nuance Labs, who run her and may keep it for up to 30 days. Edwin keeps a written transcript for 90 days. Calls last up to 3 minutes."

/** DRAFT. Nuance requires a crisis line in the app itself (docs /safety).
 *  Shown under the privacy notice and under a live call. */
export const CRISIS_LINE = "Mira is not a crisis service. In Canada and the US, call or text 988. In an emergency, call 911."

/** Proposed labels. */
export const LABELS = {
  open: "Talk to Mira",
  start: "Start",
  notNow: "Not now",
  camera: "Turn on my camera",
  connecting: "Connecting…",
  end: "End",
  mute: "Mute",
  unmute: "Unmute",
  dismiss: "Hide",
  close: "Close",
  ended: "Call ended.",
  links: "Mentioned",
  videoLabel: "Mira, an AI guide",
} as const

/** What a document link reads as. Project links read as the project's own
 *  title, from the same index the rail uses. */
export const DOCUMENT_LINKS = {
  resume: { label: "Résumé", href: "/resume" },
  "case-study": { label: "Meridian case study", href: "/case-study/meridian-deck" },
  about: { label: "About", href: "/about" },
} as const

/** Her first turn, sent after `session.started`. Not part of what Nuance
 *  reviews (a response.create instruction, up to 2,000 characters), so it
 *  lives with the copy and can change without a review. */
export const OPENING_INSTRUCTION =
  "Greet the visitor in one or two sentences: say you are Mira, an AI guide to Edwin's work, and ask what they are hiring for or what they would like to know."
