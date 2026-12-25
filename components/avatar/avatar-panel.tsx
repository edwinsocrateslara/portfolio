"use client"

// The voice panel: Amelia, an AI guide who talks about Edwin's work.
//
// ── WHAT IT DOES AT REST ──────────────────────────────────────────────────
// One line and one control. Nothing plays, nothing makes a sound, and the
// Nuance SDK is not loaded: it is imported when the visitor presses Start,
// after the privacy notice. The panel itself is a separate chunk the shell
// loads only when AVATAR_PANEL is on.
//
// THE STILL FRAME IS NOT HERE, and that is not an omission. The plan was a
// frame captured from a real session; Nuance's API Developer Agreement
// (v7, 17 Dec 2026) §2.3(a)(xiv) forbids capturing an avatar's image or
// using it "independently of the Avatar". Waiting on Edwin's decision.
//
// ── FAILURES HIDE ─────────────────────────────────────────────────────────
// An error on a portfolio is worse than the thing not being there. Any
// refusal — no credit, every slot busy, a retired persona, the day's budget
// spent, a server or store error — and the panel goes away for the rest of
// the visit, without a message. The exceptions are Nuance's own policy and
// age-check endings, whose message the SDK asks the page to show.
//
// ── TWO SIZES ─────────────────────────────────────────────────────────────
// A small resting tile, and one working size it opens to on the first click.
// The consent copy sits in the working frame; Start swaps the frame's
// contents for the call, at the same size. Nothing resizes after that click.
//
// ── THE VIDEO'S SHAPE COMES FROM THE VIDEO ────────────────────────────────
// Amelia's aspect ratio is not documented and has not been measured. Her frame
// is not a fixed box the video is fitted into: it reads videoWidth and
// videoHeight off the stream and takes that shape, as large as the working
// frame allows beside the side column. Until the first frame arrives it
// holds ASSUMED_RATIO. The measured ratio is published on the panel as
// data-video-ratio, so the first real session can be read from devtools.
// The self-view does the same with the visitor's camera track.
//
// Desktop only for v1: hidden at 900px and below (the shell's breakpoint),
// where it also never asks the server anything.
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import type { ToolCall, ToolOutput } from "@nuancelabs/js-sdk"
import type { ProjectIndexEntry } from "@/lib/project-index"
import {
  AI_DISCLOSURE,
  CRISIS_LINE,
  LABELS,
  NOTICE_LINE,
  OPENING_INSTRUCTION,
  PRIVACY_NOTICE,
  RESTING_LINE,
} from "@/lib/avatar/copy"
import { resolveLink, type Surfaced } from "@/lib/avatar/links"
import { UserRound, Video, VideoOff } from "lucide-react"
import { createLive, type Live } from "./live"
import { IDLE_SECONDS, idleSaw, idleStart, isIdle, type IdleState } from "@/lib/avatar/idle"
import { writtenForm } from "@/lib/avatar/pronunciation"

/** "away": not offered at this window size (see OFFERED); comes back if the
 *  window grows. "hidden": refused or failed — for the visit. "consent": the
 *  call window, open, before Start. */
type State = "checking" | "away" | "hidden" | "failed" | "rest" | "consent" | "starting" | "live" | "ended"


/** Amelia's frame before her first video frame arrives. 1:1 is an assumption,
 *  not a fact: it is the shape that is wrong by least whether she turns out
 *  portrait or landscape. Replace it with the measured ratio after the
 *  first real session (read data-video-ratio). */
const ASSUMED_RATIO = 1
/** The self-view before its first frame: the SDK captures the camera at 720p
 *  unless told otherwise (index.d.ts, videoCapture), which is 16:9. */
const ASSUMED_SELF_RATIO = 16 / 9
/** The side column's narrowest width; Amelia's frame takes what is left. Kept
 *  in step with --avatar-side-min in globals.css. */
const SIDE_MIN = 200
const GAP = 16

/** The ratio a video element is showing, or null before its first frame. */
const ratioOf = (v: HTMLVideoElement) => (v.videoWidth > 0 && v.videoHeight > 0 ? v.videoWidth / v.videoHeight : null)

/** Where the panel is OFFERED: any desktop-width window, whatever its
 *  height (Edwin, 22 Dec 2026). A height guard was built and removed the
 *  same day — at the 896px it needed, Edwin's own browser window (764 tall)
 *  would never have shown the panel. What the open panel covers is accepted
 *  everywhere, the front door included: it is open only by the visitor's
 *  choice. Kept in step with the 900px breakpoint in globals.css. */
const OFFERED = "(min-width: 901px)"
const PHONE = "(max-width: 900px)"

export default function AvatarPanel({ projects }: { projects: ProjectIndexEntry[] }) {
  const [state, setState] = useState<State>("checking")
  const [camera, setCamera] = useState(false)
  const [muted, setMuted] = useState(false)
  const [caption, setCaption] = useState("")
  const [links, setLinks] = useState<Surfaced[]>([])
  const [endMessage, setEndMessage] = useState<string | null>(null)
  const [details, setDetails] = useState(false)
  // THE PREVIEW SHOWS ITS FAILURES (Edwin, 22 Dec 2026). The status route
  // says `debug` off production only (lib/avatar/server.ts avatarDebug); then
  // every path that would hide the panel shows why instead. A visitor, on
  // production, still sees nothing.
  const debugRef = useRef(false)
  const [failure, setFailure] = useState<string | null>(null)
  const hide = useCallback((why: string) => {
    if (debugRef.current) {
      setFailure(why)
      setState("failed")
    } else setState("hidden")
  }, [])

  const liveRef = useRef<Live | null>(null)
  const ticketRef = useRef<string | null>(null)
  const fakeRef = useRef(false)
  const endedRef = useRef(false)
  const [ratio, setRatio] = useState<number | null>(null)
  const [selfRatio, setSelfRatio] = useState<number | null>(null)
  const [frame, setFrame] = useState<{ w: number; h: number } | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const selfRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLParagraphElement>(null)
  const captionClosed = useRef(true)
  const idleRef = useRef<IdleState>(idleStart(0))

  const stateRef = useRef<State>(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  // Whether to appear at all. The shell persists across routes, so this runs
  // once per visit. The server is asked only on a desktop-width window; one
  // that widens into OFFERED gets the panel then, one that narrows out of it
  // loses the resting tile. A call is ended only by dropping to phone width
  // (below); a short window caps the working size under the header instead.
  // There is no way to dismiss it (Edwin, 22 Dec 2026): the panel is always
  // there.
  useEffect(() => {
    const offered = window.matchMedia(OFFERED)
    let cancelled = false
    let available: boolean | null = null
    const ask = () => {
      if (available !== null) return setState(available ? "rest" : "hidden")
      setState("checking")
      fetch("/api/avatar/status", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { available: false, reason: `status route answered ${r.status}` }))
        .then((d: { available?: boolean; debug?: boolean; reason?: string }) => {
          available = d.available === true
          debugRef.current = d.debug === true
          if (cancelled) return
          if (available) setState("rest")
          else hide(`Not offered: ${d.reason ?? "unknown"}`)
        })
        .catch((e) => !cancelled && hide(`Status check failed: ${String(e)}`))
    }
    const onSize = () => {
      const now = stateRef.current
      if (offered.matches && now === "away") ask()
      else if (!offered.matches && now === "rest") setState("away")
    }
    if (offered.matches) ask()
    else setState("away")
    offered.addEventListener("change", onSize)
    return () => {
      cancelled = true
      offered.removeEventListener("change", onSize)
    }
  }, [])

  // Whether a conversation was reported for this ticket. If none was when
  // the call ends, it never started, and its count is handed back.
  const startedRef = useRef(false)
  const refundIfUnused = useCallback(() => {
    const ticket = ticketRef.current
    if (!ticket || startedRef.current || fakeRef.current) return
    ticketRef.current = null
    void fetch("/api/avatar/unused", { method: "POST", body: JSON.stringify({ ticket }), keepalive: true }).catch(() => {})
  }, [])

  const report = useCallback((path: "started" | "end", beacon = false) => {
    const id = liveRef.current?.id
    const ticket = ticketRef.current
    if (!id || !ticket || fakeRef.current) return
    if (path === "started") startedRef.current = true
    const body = JSON.stringify({ ticket, id })
    if (beacon) navigator.sendBeacon(`/api/avatar/${path}`, body)
    else void fetch(`/api/avatar/${path}`, { method: "POST", body, keepalive: true }).catch(() => {})
  }, [])

  /** The call is over, however it ended. `to` is where the panel goes. */
  const finish = useCallback(
    (to: "ended" | "hidden" | "rest", message: string | null = null) => {
      if (endedRef.current) return
      endedRef.current = true
      report("end")
      refundIfUnused()
      void liveRef.current?.disconnect().catch(() => {})
      liveRef.current = null
      setEndMessage(message)
      if (to === "hidden") hide(message ?? "The call ended with a failure.")
      else setState(to)
    },
    [report, hide, refundIfUnused]
  )

  // Closing the tab mid-call ends the call on both sides.
  useEffect(() => {
    const onHide = () => {
      if (!liveRef.current || endedRef.current) return
      endedRef.current = true
      report("end", true)
      void liveRef.current.disconnect().catch(() => {})
    }
    window.addEventListener("pagehide", onHide)
    return () => window.removeEventListener("pagehide", onHide)
  }, [report])

  // Down to phone width mid-call, the shell's breakpoint hides the panel.
  // A hidden panel with a live microphone is worse than an ended call.
  useEffect(() => {
    const phone = window.matchMedia(PHONE)
    const onPhone = () => {
      if (phone.matches && liveRef.current && !endedRef.current) finish("hidden")
    }
    phone.addEventListener("change", onPhone)
    return () => phone.removeEventListener("change", onPhone)
  }, [finish])

  const resolve = useCallback((raw: unknown) => resolveLink(raw, projects), [projects])

  const answer = useCallback(
    async (live: Live, call: ToolCall) => {
      let output: ToolOutput
      if (call.name === "show_link") {
        const link = resolve(call.arguments?.target)
        if (link) {
          setLinks((cur) => [link, ...cur.filter((l) => l.key !== link.key)].slice(0, 4))
          output = { ok: true, shown: link.label }
        } else {
          output = { error: { message: "No such project or page. Use a slug from the document, or resume, case-study or about." } }
        }
      } else if (call.name === "read_section") {
        // The document's own text, passed on as it comes: whole, up to
        // RESULT_MAX_CHARS (lib/avatar/sections.ts readSection).
        try {
          const res = await fetch("/api/avatar/tool", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: call.name, arguments: call.arguments }),
            signal: AbortSignal.timeout(8_000),
          })
          output = ((await res.json()) as { output: ToolOutput }).output
        } catch {
          output = { error: { message: "The document could not be read just now." } }
        }
      } else {
        output = { error: { message: "Unknown tool." } }
      }
      await live.sendToolResult(call.callId, output).catch(() => {})
    },
    [resolve]
  )

  const start = useCallback(async () => {
    setState("starting")
    setLinks([])
    setCaption("")
    setMuted(false)
    setEndMessage(null)
    setRatio(null)
    setSelfRatio(null)
    endedRef.current = false
    captionClosed.current = true

    let minted: { ok?: boolean; fake?: boolean; token?: string; ticket?: string; maxSessionSeconds?: number; reason?: string; detail?: string | null }
    try {
      const res = await fetch("/api/avatar/session", { method: "POST" })
      minted = await res.json()
      if (!res.ok || !minted.ok || !minted.token || !minted.maxSessionSeconds) {
        // Refused before a token existed: nothing was counted against the
        // visitor or the day (caps.ts admit rolls back), and nothing billed.
        hide(`Start refused by the server (${res.status}): ${minted.reason ?? "no reason"}${minted.detail ? ` — ${minted.detail}` : ""}. Not counted against today's calls; nothing billed.`)
        return
      }
    } catch (e) {
      hide(`Start failed reaching the server: ${String(e)}`)
      return
    }
    ticketRef.current = minted.ticket ?? null
    fakeRef.current = minted.fake === true
    startedRef.current = false

    let live: Live
    try {
      live = await createLive(
        { token: minted.token!, maxSessionSeconds: minted.maxSessionSeconds!, cameraEnabled: camera },
        fakeRef.current
      )
    } catch (e) {
      refundIfUnused()
      hide(`Could not load the Nuance SDK: ${String(e)}. Not counted: handed back.`)
      return
    }
    liveRef.current = live

    let presented = false
    let started = false
    let opened = false
    const open = () => {
      if (opened || !presented || !started) return
      opened = true
      setState("live")
      void live
        .sendInterfaceEvent({ type: "response.create", response: { instructions: OPENING_INSTRUCTION } })
        .catch(() => {})
    }

    live.onChange((e) => {
      if (e.type === "session-created") report("started")
      if (e.type === "avatar-presented") {
        presented = true
        open()
      }
      if (e.type === "session-ended") {
        if (e.reason === "refused") finish("hidden", `Nuance refused the conversation: ${e.message ?? "no message"}. ${startedRef.current ? "Counted against today's calls" : "Not counted: handed back"}; nothing billed unless she started.`)
        else if (e.reason === "policy-violation" || e.reason === "age-check") finish("ended", e.message ?? null)
        else finish("ended")
      }
      if (e.type === "state-changed" && e.state === "disconnected") finish("ended")
    })
    live.onInterfaceEvent((e) => {
      idleRef.current = idleSaw(idleRef.current, String(e.type), Date.now())
      if (e.type === "session.started") {
        idleRef.current = idleStart(Date.now())
        started = true
        open()
      }
      if (e.type === "session.output_transcript.delta") {
        const delta = String(e.delta ?? "")
        // Read the flag NOW, at the event, not inside the updater: React runs
        // updaters later, by which time the reply may have finished and the
        // flag flipped — the caption then showed only her last word.
        const fresh = captionClosed.current
        captionClosed.current = false
        setCaption((cur) => (fresh ? delta : cur + delta))
      }
      if (e.type === "session.output_audio.done") captionClosed.current = true
    })
    live.onToolCall((call) => void answer(live, call))
    live.attach(videoRef.current, audioRef.current, selfRef.current)

    try {
      await live.connect()
    } catch (e) {
      // A denied microphone is the visitor's choice, not a failure: back to
      // rest. Anything else — busy, capacity, credit — hides.
      const err = e as Error
      finish(
        err?.name === "MediaAccessError" ? "rest" : "hidden",
        `Connecting failed: ${err?.name ?? "Error"}: ${err?.message ?? String(e)}. ${startedRef.current ? "Counted against today's calls (a conversation was created)" : "Not counted: handed back"}; nothing billed — she never started.`
      )
    }
  }, [camera, answer, finish, report])

  // Amelia's frame: her ratio, as large as fits beside the side column. Re-fit
  // when the ratio becomes known and if the stage's box changes (a capped
  // panel on a short window). The window is the same before Start and during
  // the call: clicking the tile puts the visitor straight into it.
  const inCall = state === "starting" || state === "live"
  const inWindow = state === "consent" || inCall
  useEffect(() => {
    const stage = stageRef.current
    if (!inWindow || !stage) return
    const r = ratio ?? ASSUMED_RATIO
    const fit = () => {
      const availW = stage.clientWidth - SIDE_MIN - GAP
      const availH = stage.clientHeight
      const w = Math.max(0, Math.min(availW, availH * r))
      setFrame({ w: Math.floor(w), h: Math.floor(w / r) })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [inWindow, ratio])

  // A call nobody is in ends itself (lib/avatar/idle.ts). The fake can be
  // told a shorter limit, for the gates.
  useEffect(() => {
    if (state !== "live") return
    const fakeSeconds = fakeRef.current ? Number(sessionStorage.getItem("avatar-idle-seconds")) : 0
    const seconds = fakeSeconds > 0 ? fakeSeconds : IDLE_SECONDS
    const t = setInterval(() => {
      if (isIdle(idleRef.current, Date.now(), seconds)) finish("ended", LABELS.idleEnded)
    }, 1000)
    return () => clearInterval(t)
  }, [state, finish])

  // Her latest words stay in view: the caption box scrolls to its end.
  useEffect(() => {
    const c = captionRef.current
    if (c) c.scrollTop = c.scrollHeight
  }, [caption])

  const toggleMute = useCallback(async () => {
    const next = !muted
    await liveRef.current?.setMuted(next).catch(() => {})
    setMuted(next)
  }, [muted])

  // The camera starts OFF (Edwin, 22 Dec 2026) and is one toggle, before the
  // call and during it.
  const toggleCamera = useCallback(async () => {
    const next = !camera
    const live = liveRef.current
    if (live) await live.setCamera(next).catch(() => {})
    setCamera(next)
  }, [camera])
  // A self-view mounted mid-call needs the track attached to it.
  useEffect(() => {
    liveRef.current?.attach(videoRef.current, audioRef.current, selfRef.current)
  }, [camera])

  const openWindow = useCallback(() => {
    setCamera(false)
    setDetails(false)
    setState("consent")
  }, [])

  if (state === "checking" || state === "hidden" || state === "away") return null

  if (state === "failed") {
    // Preview only (see debugRef). Plain words, no styling of its own beyond
    // the panel's: this is a testing aid, not a designed surface.
    return (
      <aside className="avatar-panel" data-avatar-panel data-state="failed" data-size="rest" role="alert">
        <p className="type-label avatar-links-label">{LABELS.failedPreview}</p>
        <p className="type-caption avatar-notice" data-failure>
          {failure}
        </p>
        <div className="avatar-actions">
          <button type="button" className="type-action avatar-btn" onClick={() => setState("rest")}>
            {LABELS.close}
          </button>
        </div>
      </aside>
    )
  }

  const size = state === "rest" ? "rest" : "work"
  const linkList = links.length > 0 && (
    <nav className="avatar-links" aria-label={LABELS.links}>
      <p className="type-label avatar-links-label">{LABELS.links}</p>
      {links.map((l) => (
        <Link key={l.key} href={l.href} className="type-caption avatar-link">
          {l.label}
        </Link>
      ))}
    </nav>
  )

  return (
    <aside
      className="avatar-panel"
      data-avatar-panel
      data-state={state}
      data-size={size}
      data-video-ratio={ratio ? ratio.toFixed(4) : undefined}
      aria-label={LABELS.videoLabel}
    >
      {state === "rest" && (
        <>
          {/* A tile in video dimensions, so it reads as a video call — and
              no picture of her: Nuance's Developer Agreement §2.3(a)(xiv)
              forbids using the avatar's image apart from the avatar. A
              neutral figure stands in for the face. */}
          <button type="button" className="avatar-tile" data-primary onClick={openWindow}>
            <span className="avatar-tile-frame" aria-hidden="true">
              <UserRound className="avatar-tile-figure" strokeWidth={1.25} />
              <span className="avatar-tile-cam">
                <Video size={16} strokeWidth={1.5} />
              </span>
            </span>
            <span className="type-action avatar-tile-label">{LABELS.open}</span>
          </button>
          <p className="type-caption avatar-line avatar-rest-line">{RESTING_LINE}</p>
        </>
      )}

      {inWindow && (
        <>
          <div className="avatar-stage" ref={stageRef}>
            {/* The persona's video, whole: never cropped, never covered, not
                even by a rounded corner — Nuance's AI label is part of the
                picture and its position is not documented (docs /safety:
                "Don't hide, crop or remove anything that shows the persona
                is an AI"). Nothing is laid over this frame, the self-view
                included. */}
            <div
              className="avatar-video-frame"
              style={frame ? { width: frame.w, height: frame.h } : undefined}
            >
              {inCall ? (
                <>
                  <video
                    ref={videoRef}
                    className="avatar-video"
                    autoPlay
                    playsInline
                    aria-label={LABELS.videoLabel}
                    onLoadedMetadata={(e) => setRatio(ratioOf(e.currentTarget))}
                    onResize={(e) => setRatio(ratioOf(e.currentTarget))}
                  />
                  <audio ref={audioRef} autoPlay />
                </>
              ) : (
                // Before Start: the empty frame, with the tile's figure.
                <span className="avatar-frame-empty" aria-hidden="true">
                  <UserRound className="avatar-tile-figure" strokeWidth={1.25} />
                </span>
              )}
            </div>
            <div className="avatar-side">
              {/* Beside her video, never over it, from the moment the window
                  opens to the end of the call. */}
              <p className="type-caption avatar-disclosure" data-ai-disclosure>
                {AI_DISCLOSURE}
              </p>
              {camera && inCall && (
                <div className="avatar-self-frame" style={{ aspectRatio: selfRatio ?? ASSUMED_SELF_RATIO }}>
                  <video
                    ref={selfRef}
                    className="avatar-self"
                    autoPlay
                    playsInline
                    muted
                    aria-label={LABELS.selfView}
                    onLoadedMetadata={(e) => setSelfRatio(ratioOf(e.currentTarget))}
                    onResize={(e) => setSelfRatio(ratioOf(e.currentTarget))}
                  />
                </div>
              )}
              {state === "consent" && (
                // Where the privacy paragraph was: one line, before anything
                // is sent, and the full text behind its link (Edwin).
                <div className="avatar-notice-block">
                  <p className="type-caption avatar-notice" data-notice-line>
                    {NOTICE_LINE}{" "}
                    <button
                      type="button"
                      className="type-caption avatar-link"
                      aria-expanded={details}
                      onClick={() => setDetails((d) => !d)}
                    >
                      {LABELS.details}
                    </button>
                  </p>
                  {details && <p className="type-caption avatar-notice">{PRIVACY_NOTICE}</p>}
                </div>
              )}
              {state === "starting" && <p className="type-caption avatar-line">{LABELS.connecting}</p>}
              <p ref={captionRef} className="type-caption avatar-caption" aria-live="polite">
                {/* Her words as written, not as respelled for her voice. */}
                {writtenForm(caption.trim())}
              </p>
              {linkList}
            </div>
          </div>
          <div className="avatar-footer">
            <p className="type-caption avatar-crisis">{CRISIS_LINE}</p>
            <div className="avatar-actions">
              <button
                type="button"
                className="avatar-btn avatar-icon-btn"
                aria-pressed={camera}
                aria-label={camera ? LABELS.cameraOff : LABELS.cameraOn}
                title={camera ? LABELS.cameraOff : LABELS.cameraOn}
                onClick={() => void toggleCamera()}
              >
                {camera ? <Video size={16} strokeWidth={1.5} /> : <VideoOff size={16} strokeWidth={1.5} />}
              </button>
              {state === "consent" ? (
                <>
                  <button type="button" className="type-action avatar-btn" data-primary onClick={() => void start()}>
                    {LABELS.start}
                  </button>
                  <button type="button" className="type-action avatar-btn" onClick={() => setState("rest")}>
                    {LABELS.notNow}
                  </button>
                </>
              ) : (
                <>
                  {state === "live" && (
                    <button type="button" className="type-action avatar-btn" aria-pressed={muted} onClick={() => void toggleMute()}>
                      {muted ? LABELS.unmute : LABELS.mute}
                    </button>
                  )}
                  <button type="button" className="type-action avatar-btn" onClick={() => finish("ended")}>
                    {LABELS.end}
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {state === "ended" && (
        <>
          <div className="avatar-ended">
            <p className="type-body avatar-line">{endMessage ?? LABELS.ended}</p>
            {linkList}
          </div>
          <div className="avatar-actions">
            <button type="button" className="type-action avatar-btn" onClick={() => setState("rest")}>
              {LABELS.close}
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
