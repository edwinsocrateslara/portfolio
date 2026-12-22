// Ending a call nobody is in. Nuance has no silence timeout: a conversation
// runs until its time limit (docs /limits names only that, credits, and a
// polling rule the SDK satisfies). Its end_call tool is for "after saying
// goodbye", not for silence. So a visitor who opens a call and wanders off
// would be billed the full 10 minutes (Edwin, 22 Dec 2026: "I don't want to
// pay for ten minutes of nothing"). The page ends it instead.
//
// THE RULE. Silence is counted from the LATER of the visitor's last words
// (session.input_transcript.*) and the end of her last reply
// (session.output_audio.done) — never while she is talking, so a long answer
// to a quiet listener is not cut off. IDLE_SECONDS of it ends the call: at
// $6 an hour, a minute of nothing costs $0.10.
//
// Pure, so check:api can drive it with a clock.

export const IDLE_SECONDS = 60

export type IdleState = { last: number; herTurn: boolean }

export const idleStart = (now: number): IdleState => ({ last: now, herTurn: false })

/** An interface event, folded into the state. */
export function idleSaw(s: IdleState, type: string, now: number): IdleState {
  if (type === "session.input_transcript.delta" || type === "session.input_transcript.done") return { ...s, last: now }
  if (type === "session.output_transcript.delta") return { last: now, herTurn: true }
  if (type === "session.output_audio.done") return { last: now, herTurn: false }
  return s
}

export const isIdle = (s: IdleState, now: number, seconds = IDLE_SECONDS) => !s.herTurn && now - s.last >= seconds * 1000
