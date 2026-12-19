"use client"

// The voice panel: Mira, an AI guide who talks about Edwin's work.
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
// Desktop only for v1: hidden at 900px and below (the shell's breakpoint),
// where it also never asks the server anything.
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import type { ToolCall, ToolOutput } from "@nuancelabs/js-sdk"
import type { ProjectIndexEntry } from "@/lib/project-index"
import {
  CRISIS_LINE,
  DOCUMENT_LINKS,
  LABELS,
  OPENING_INSTRUCTION,
  PRIVACY_NOTICE,
  RESTING_LINE,
} from "@/lib/avatar/copy"
import { createLive, type Live } from "./live"

type State = "checking" | "hidden" | "rest" | "consent" | "starting" | "live" | "ended"

type Surfaced = { key: string; label: string; href?: string; slug?: string }

const DISMISSED = "avatar-panel-dismissed"
const DESKTOP = "(min-width: 901px)"

export default function AvatarPanel({
  projects,
  onOpenProject,
}: {
  projects: ProjectIndexEntry[]
  /** Opens a project that has no URL (the off-rail one) the way the shell
   *  does: its thread, in place. */
  onOpenProject: (slug: string) => void
}) {
  const [state, setState] = useState<State>("checking")
  const [camera, setCamera] = useState(false)
  const [muted, setMuted] = useState(false)
  const [caption, setCaption] = useState("")
  const [links, setLinks] = useState<Surfaced[]>([])
  const [endMessage, setEndMessage] = useState<string | null>(null)

  const liveRef = useRef<Live | null>(null)
  const ticketRef = useRef<string | null>(null)
  const fakeRef = useRef(false)
  const endedRef = useRef(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const captionClosed = useRef(true)

  // Whether to appear at all: once per visit (the shell persists across
  // routes, so this runs once), and never on a phone-sized window.
  useEffect(() => {
    if (!window.matchMedia(DESKTOP).matches || sessionStorage.getItem(DISMISSED)) {
      setState("hidden")
      return
    }
    let cancelled = false
    fetch("/api/avatar/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { available: false }))
      .then((d: { available?: boolean }) => !cancelled && setState(d.available ? "rest" : "hidden"))
      .catch(() => !cancelled && setState("hidden"))
    return () => {
      cancelled = true
    }
  }, [])

  const report = useCallback((path: "started" | "end", beacon = false) => {
    const id = liveRef.current?.id
    const ticket = ticketRef.current
    if (!id || !ticket || fakeRef.current) return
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
      void liveRef.current?.disconnect().catch(() => {})
      liveRef.current = null
      setEndMessage(message)
      setState(to)
    },
    [report]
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

  const resolve = useCallback(
    (raw: unknown): Surfaced | null => {
      const target = typeof raw === "string" ? raw.trim().toLowerCase() : ""
      if (target in DOCUMENT_LINKS) {
        const d = DOCUMENT_LINKS[target as keyof typeof DOCUMENT_LINKS]
        return { key: target, label: d.label, href: d.href }
      }
      const p = projects.find((x) => x.slug === target)
      if (!p) return null
      // Client and title, as the document heads the project: "Meridian —
      // Mobile Banking Redesign". The title alone can be a fragment ("built
      // at FutureFit AI").
      const label = `${p.client} — ${p.projectTitle}`
      return p.section === "off-rail"
        ? { key: p.slug, label, slug: p.slug }
        : { key: p.slug, label, href: `/work/${p.slug}` }
    },
    [projects]
  )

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
        try {
          const res = await fetch("/api/avatar/tool", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: call.name, arguments: call.arguments }),
            signal: AbortSignal.timeout(8_000),
          })
          output = (await res.json()) as ToolOutput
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
    endedRef.current = false
    captionClosed.current = true

    let minted: { ok?: boolean; fake?: boolean; token?: string; ticket?: string; maxSessionSeconds?: number }
    try {
      const res = await fetch("/api/avatar/session", { method: "POST" })
      minted = await res.json()
      if (!res.ok || !minted.ok || !minted.token || !minted.maxSessionSeconds) throw new Error("refused")
    } catch {
      setState("hidden")
      return
    }
    ticketRef.current = minted.ticket ?? null
    fakeRef.current = minted.fake === true

    let live: Live
    try {
      live = await createLive(
        { token: minted.token!, maxSessionSeconds: minted.maxSessionSeconds!, cameraEnabled: camera },
        fakeRef.current
      )
    } catch {
      setState("hidden")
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
        if (e.reason === "refused") finish("hidden")
        else if (e.reason === "policy-violation" || e.reason === "age-check") finish("ended", e.message ?? null)
        else finish("ended")
      }
      if (e.type === "state-changed" && e.state === "disconnected") finish("ended")
    })
    live.onInterfaceEvent((e) => {
      if (e.type === "session.started") {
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
    live.attach(videoRef.current, audioRef.current)

    try {
      await live.connect()
    } catch (e) {
      // A denied microphone is the visitor's choice, not a failure: back to
      // rest. Anything else — busy, capacity, credit — hides.
      const name = (e as Error)?.name
      finish(name === "MediaAccessError" ? "rest" : "hidden")
    }
  }, [camera, answer, finish, report])

  const toggleMute = useCallback(async () => {
    const next = !muted
    await liveRef.current?.setMuted(next).catch(() => {})
    setMuted(next)
  }, [muted])

  const dismiss = useCallback(() => {
    sessionStorage.setItem(DISMISSED, "1")
    setState("hidden")
  }, [])

  if (state === "checking" || state === "hidden") return null

  const inCall = state === "starting" || state === "live"

  return (
    <aside className="avatar-panel" data-avatar-panel data-state={state} aria-label={LABELS.videoLabel}>
      {inCall && (
        // The persona's video, whole: never cropped, never covered, not even
        // by a rounded corner — Nuance's AI label is part of the frame and
        // may sit in one (docs /safety: don't hide, crop or remove it).
        <div className="avatar-video-frame">
          <video ref={videoRef} className="avatar-video" autoPlay playsInline aria-label={LABELS.videoLabel} />
          <audio ref={audioRef} autoPlay />
        </div>
      )}
      {state === "starting" && <p className="type-caption avatar-line">{LABELS.connecting}</p>}

      {state === "rest" && <p className="type-body avatar-line">{RESTING_LINE}</p>}

      {state === "consent" && (
        <div className="avatar-consent">
          <p className="type-caption avatar-notice">{PRIVACY_NOTICE}</p>
          <label className="type-caption avatar-check">
            <input type="checkbox" checked={camera} onChange={(e) => setCamera(e.target.checked)} />
            {LABELS.camera}
          </label>
          <p className="type-caption avatar-crisis">{CRISIS_LINE}</p>
        </div>
      )}

      {state === "live" && caption && <p className="type-caption avatar-caption">{caption.trim()}</p>}

      {state === "ended" && (
        <p className="type-caption avatar-line">{endMessage ?? LABELS.ended}</p>
      )}

      {links.length > 0 && (
        <nav className="avatar-links" aria-label={LABELS.links}>
          <p className="type-label avatar-links-label">{LABELS.links}</p>
          {links.map((l) =>
            l.href ? (
              <Link key={l.key} href={l.href} className="type-caption avatar-link">
                {l.label}
              </Link>
            ) : (
              <button key={l.key} type="button" className="type-caption avatar-link" onClick={() => onOpenProject(l.slug!)}>
                {l.label}
              </button>
            )
          )}
        </nav>
      )}

      <div className="avatar-actions">
        {state === "rest" && (
          <>
            <button type="button" className="type-action avatar-btn" data-primary onClick={() => setState("consent")}>
              {LABELS.open}
            </button>
            <button type="button" className="type-action avatar-btn" onClick={dismiss}>
              {LABELS.dismiss}
            </button>
          </>
        )}
        {state === "consent" && (
          <>
            <button type="button" className="type-action avatar-btn" data-primary onClick={() => void start()}>
              {LABELS.start}
            </button>
            <button type="button" className="type-action avatar-btn" onClick={() => setState("rest")}>
              {LABELS.notNow}
            </button>
          </>
        )}
        {inCall && (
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
        {state === "ended" && (
          <button type="button" className="type-action avatar-btn" onClick={() => setState("rest")}>
            {LABELS.close}
          </button>
        )}
      </div>

      {state === "live" && <p className="type-caption avatar-crisis">{CRISIS_LINE}</p>}
    </aside>
  )
}
