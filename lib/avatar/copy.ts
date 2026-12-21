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
// ── EDWIN'S DECISIONS ───────────────────────────────────────────────────
// RESTING_LINE, PRIVACY_NOTICE and CRISIS_LINE are approved (Edwin: the
// notice 19 Dec 2026, the other two 21 Dec, as drafted). The labels below
// them are still proposals.

/** APPROVED 21 Dec 2026; name changed to Amelia by Edwin, 22 Dec. The one line at rest, beside the panel's open control. Has to say
 *  it is an AI before anyone interacts: Nuance API Developer Agreement
 *  §4.4(b)(i). */
export const RESTING_LINE = "Ask Amelia, an AI guide to Edwin's work, which projects fit your role."

/** The one claim that she is an AI, in one wording, stated twice: it opens
 *  the consent notice, and it stays on screen through the call, beside her
 *  video (Edwin, 22 Dec 2026). Nuance API Developer Agreement §4.4(b)(i)
 *  asks for it "clearly and conspicuously" within the app; Nuance's own label
 *  in the video is undocumented and shrinks with her frame, so this is ours.
 *  check:avatar holds both places to this constant. */
export const AI_DISCLOSURE = "Amelia is an AI, not Edwin."

/** APPROVED 19 Dec 2026; name changed to Amelia by Edwin, 22 Dec. Shown after the first click, before anything is
 *  sent anywhere. Facts behind it, Nuance API Developer Agreement v7
 *  (effective 17 Dec 2026):
 *  - §1.6/§1.10: "Developer Content" includes an end user's voice, face and
 *    image captured during the interaction.
 *  - §5.3: Nuance deletes it within 30 days of the session; its
 *    sub-processors within 60. Exceptions: (a) longer where law requires;
 *    (b) up to 2 years if a safety system flags the call; (c) sub-processors'
 *    own flags, up to 2 years; (d) up to 2 years if WE report the call to
 *    Nuance; (e) de-identified data from text transcripts, §6.2(c), kept
 *    indefinitely and not deletable — not used for training, per §6.2(b)(c).
 *  Every period is listed: once some are, leaving one out makes the rest
 *  misleading (Edwin's ruling). (d) is folded into "flagged for safety
 *  review" — a call reported to Nuance is held for investigation, the same
 *  kind of hold. (e) is worded as §6.2(c) defines it: data derived from the
 *  text transcript with personal information removed, not a recording.
 *  An earlier draft said "up to 30 days": that is Nuance alone, without its
 *  sub-processors or the exceptions. Do not restore it.
 *  Ours: transcripts 90 days (caps.ts transcriptDays); a session is 170 s. */
export const PRIVACY_NOTICE =
  AI_DISCLOSURE +
  " When you start, your voice — and your camera, if you turn it on — goes to Nuance Labs, who run her. Their terms let them keep it for up to 60 days, or longer if a call is flagged for safety review or the law requires it. Text from the transcript, with anything that identifies you removed, they may keep indefinitely. Edwin keeps a written transcript for 90 days. Calls last up to 3 minutes."

/** APPROVED 21 Dec 2026; name changed to Amelia by Edwin, 22 Dec. Nuance requires a crisis line in the app itself (docs /safety).
 *  Shown under the privacy notice and under a live call. */
export const CRISIS_LINE = "Amelia is not a crisis service. In Canada and the US, call or text 988. In an emergency, call 911."

/** Proposed labels. */
export const LABELS = {
  open: "Talk to Amelia",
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
  videoLabel: "Amelia, an AI guide",
  selfView: "Your camera",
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
  "Greet the visitor in one or two sentences: say you are Amelia, an AI guide to Edwin's work, and ask what they are hiring for or what they would like to know."
