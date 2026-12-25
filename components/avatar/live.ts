// The one seam between the panel and Nuance. The real conversation comes from
// @nuancelabs/js-sdk, IMPORTED ON START — never at rest, so a visitor who
// never clicks downloads none of it. The fake (AVATAR_FAKE=1, never on
// production) implements the same surface with a script, so every line of
// the panel runs the same in both.
import type { ConversationEvent, ToolCall, ToolOutput } from "@nuancelabs/js-sdk"

export type Live = {
  readonly id: string | null
  onChange(h: (e: ConversationEvent) => void): () => void
  onInterfaceEvent(h: (e: Record<string, unknown>) => void): () => void
  onToolCall(h: (c: ToolCall) => void): () => void
  sendToolResult(callId: string, output: ToolOutput): Promise<void>
  sendInterfaceEvent(e: Record<string, unknown>): Promise<void>
  connect(): Promise<void>
  disconnect(): Promise<void>
  /** Amelia's video and audio, and the visitor's own camera (the self-view).
   *  The SDK hands over both video tracks; the self-view element is ours. */
  attach(video: HTMLVideoElement | null, audio: HTMLAudioElement | null, self: HTMLVideoElement | null): void
  setMuted(muted: boolean): Promise<void>
  /** The visitor's camera, on or off mid-call. The token keeps the camera
   *  available; the SDK starts it with cameraEnabled and turns it on and off
   *  with user.enableVideo() / disableVideo(). */
  setCamera(on: boolean): Promise<void>
}

export type LiveOptions = {
  token: string
  maxSessionSeconds: number
  cameraEnabled: boolean
}

export async function createLive(opts: LiveOptions, fake: boolean): Promise<Live> {
  if (fake) return createFake(opts.cameraEnabled)
  const { createNuanceConversation } = await import("@nuancelabs/js-sdk")
  let used = false
  const conv = createNuanceConversation({
    // A token starts one conversation. The SDK asks again only to reconnect a
    // new conversation, which this panel never does: a second ask fails.
    token: async () => {
      if (used) throw new Error("token already used")
      used = true
      return opts.token
    },
    maxSessionSeconds: opts.maxSessionSeconds,
    mediaDevices: { cameraEnabled: opts.cameraEnabled },
    // No anonymous id kept in the visitor's localStorage: the server names
    // the end user (a hash of the address) when it mints the token.
    visitorId: false,
  })
  let video: HTMLVideoElement | null = null
  let audio: HTMLAudioElement | null = null
  let self: HTMLVideoElement | null = null
  const attachNow = () => {
    try {
      if (video) conv.avatar.videoTrack?.attach(video)
      if (audio) conv.avatar.audioTrack?.attach(audio)
      if (self) conv.user.videoTrack?.attach(self)
    } catch {
      // Not connected yet; tracks-changed tries again.
    }
  }
  conv.onChange((e) => {
    if (e.type === "tracks-changed" || e.type === "camera-changed") attachNow()
  })
  return {
    get id() {
      return conv.id
    },
    onChange: (h) => conv.onChange(h),
    onInterfaceEvent: (h) => conv.onInterfaceEvent(h),
    onToolCall: (h) => conv.onToolCall(h),
    sendToolResult: (id, out) => conv.sendToolResult(id, out),
    sendInterfaceEvent: (e) => conv.sendInterfaceEvent(e),
    connect: () => conv.connect(),
    disconnect: () => conv.disconnect(),
    attach(v, a, me) {
      video = v
      audio = a
      self = me
      attachNow()
    },
    setMuted: (m) => (m ? conv.user.muteAudio() : conv.user.unmuteAudio()),
    async setCamera(on) {
      if (on) await conv.user.enableVideo()
      else await conv.user.disableVideo()
      attachNow()
    },
  }
}

/** The shape of the fake's stand-in for Amelia's video, "w:h". Amelia's real
 *  ratio is not documented and has not been measured; the fake uses a
 *  DIFFERENT shape from the panel's assumption on purpose, so a review shows
 *  the frame taking its ratio from the video. sessionStorage
 *  avatar-fake-ratio overrides it ("16:9", "1:1") to try other shapes. */
const FAKE_RATIO = "9:16"

/** A scripted call: she greets, reads one section, recommends one project
 *  with show_link, and
 *  hangs up. About 20 seconds. Video is a drawn stand-in at
 *  FAKE_RATIO; with the camera on, the self-view is the browser's real camera,
 *  opened the way the SDK would. */
function createFake(cameraOnAtStart: boolean): Live {
  let cameraEnabled = cameraOnAtStart
  let selfEl: HTMLVideoElement | null = null
  const change = new Set<(e: ConversationEvent) => void>()
  const iface = new Set<(e: Record<string, unknown>) => void>()
  const tools = new Set<(c: ToolCall) => void>()
  const waiting = new Map<string, (out: ToolOutput) => void>()
  const timers: ReturnType<typeof setTimeout>[] = []
  let ended = false
  const id = "00000000-0000-4000-8000-000000000000"
  const emit = (e: ConversationEvent) => change.forEach((h) => h(e))
  const say = (text: string) => {
    for (const word of text.split(" ")) iface.forEach((h) => h({ type: "session.output_transcript.delta", delta: `${word} ` }))
    iface.forEach((h) => h({ type: "session.output_audio.done" }))
  }
  const call = (name: string, args: Record<string, unknown>) =>
    new Promise<ToolOutput>((resolve) => {
      const callId = `fake-${name}-${waiting.size}`
      waiting.set(callId, resolve)
      const c = { callId, name, arguments: args, argumentsJson: JSON.stringify(args), delegationId: "fake" }
      tools.forEach((h) => h(c as ToolCall))
    })
  const later = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)))
  let paint: ReturnType<typeof setInterval> | undefined
  let camera: MediaStream | null = null
  const end = () => {
    if (ended) return
    ended = true
    timers.forEach(clearTimeout)
    clearInterval(paint)
    camera?.getTracks().forEach((t) => t.stop())
    emit({ type: "session-ended", reason: "ended", endReason: "end_call" })
    emit({ type: "state-changed", state: "disconnected" })
  }

  const openCamera = () => {
    if (!selfEl || !cameraEnabled) return
    if (camera) {
      selfEl.srcObject = camera
      return
    }
    const el = selfEl
    void navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((s) => {
        if (ended || !cameraEnabled) return s.getTracks().forEach((t) => t.stop())
        camera = s
        el.srcObject = s
      })
      .catch(() => {})
  }

  return {
    get id() {
      return id
    },
    onChange(h) {
      change.add(h)
      return () => change.delete(h)
    },
    onInterfaceEvent(h) {
      iface.add(h)
      return () => iface.delete(h)
    },
    onToolCall(h) {
      tools.add(h)
      return () => tools.delete(h)
    },
    async sendToolResult(callId, out) {
      waiting.get(callId)?.(out)
      waiting.delete(callId)
    },
    async sendInterfaceEvent(e) {
      if (e.type !== "response.create") return
      void (async () => {
        await later(600)
        say("(Fake call.) Hi, I'm Amelia, an AI guide to Edwin's work. What are you hiring for?")
        await later(1500)
        // A real lookup through the page's relay and /api/avatar/tool; its
        // length is left in sessionStorage so a review can see the section
        // arrived whole rather than cut.
        const read = await call("read_section", { section: "complex-ntwrk-live-selling-auction-experience" })
        sessionStorage.setItem("avatar-fake-read", typeof read === "string" ? String(read.length) : JSON.stringify(read))
        await later(1000)
        // Respelled the way the guide has her write it, so a review sees the
        // caption put the written words back (lib/avatar/pronunciation.ts).
        say("His live auction work at Complex Network is a good place to start: chat messages per show went up 172%. Coin-lee is another.")
        await call("show_link", { target: "live-selling" })
        await later(1200)
        await call("show_link", { target: "resume" })
        say("His resume has the rest. Thanks for stopping by.")
        // "avatar-fake-linger": stay connected, silent, so the silence rule
        // (lib/avatar/idle.ts) can be watched ending the call.
        if (sessionStorage.getItem("avatar-fake-linger")) return
        await later(4000)
        end()
      })()
    },
    async connect() {
      emit({ type: "state-changed", state: "connecting" })
      emit({ type: "session-created", id })
      await later(700)
      emit({ type: "state-changed", state: "connected" })
      emit({ type: "avatar-ready" })
      emit({ type: "avatar-presented" })
      iface.forEach((h) => h({ type: "session.started" }))
    },
    async disconnect() {
      end()
    },
    attach(video, _audio, self) {
      if (video) {
        const [w, h] = (sessionStorage.getItem("avatar-fake-ratio") ?? FAKE_RATIO).split(":").map(Number)
        const canvas = document.createElement("canvas")
        canvas.width = w * 40
        canvas.height = h * 40
        const g = canvas.getContext("2d")!
        const draw = () => {
          g.fillStyle = "dimgray" // a test pattern, never shown on production
          g.fillRect(0, 0, canvas.width, canvas.height)
          g.fillStyle = "white"
          g.font = `${Math.round(canvas.width / 12)}px sans-serif`
          g.fillText(`FAKE ${w}:${h}`, canvas.width / 12, canvas.height / 2)
        }
        draw()
        paint = setInterval(draw, 500)
        video.srcObject = canvas.captureStream(2)
      }
      selfEl = self
      openCamera()
    },
    async setMuted() {},
    async setCamera(on) {
      cameraEnabled = on
      if (!on) {
        camera?.getTracks().forEach((t) => t.stop())
        camera = null
      } else openCamera()
    },
  }
}
