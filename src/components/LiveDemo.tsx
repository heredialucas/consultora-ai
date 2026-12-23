"use client"

import { useEffect, useRef, useState } from "react"
import { useI18n } from "@/dictionaries/provider"
import Reveal from "./Reveal"

type Channel = "instagram" | "whatsapp"
type Msg = { from: "me" | "bot"; text: string; card?: "menu" | "summary" }

const skins: Record<Channel, { head: string; bg: string; mine: string; theirs: string; chip: string; accent: string }> = {
  instagram: {
    head: "bg-gradient-to-r from-[#833ab4] via-[#e1306c] to-[#fd8d32] text-white",
    bg: "bg-white",
    mine: "bg-[#3797f0] text-white",
    theirs: "bg-[#efefef] text-ink",
    chip: "border-[#e1306c] text-[#b01e55] hover:bg-[#e1306c] hover:text-white",
    accent: "#e1306c",
  },
  whatsapp: {
    head: "bg-[#0b6b4f] text-white",
    bg: "bg-[#ece5dc]",
    mine: "bg-[#d9fdd3] text-ink",
    theirs: "bg-white text-ink",
    chip: "border-[#0b6b4f] text-[#0b6b4f] hover:bg-[#0b6b4f] hover:text-white",
    accent: "#25d366",
  },
}

// Demo simulada (sin IA ni servidor): el guion vive en el diccionario, con un negocio ficticio.
export default function LiveDemo() {
  const { dict } = useI18n()
  const d = dict.demo
  const [channel, setChannel] = useState<Channel>("instagram")
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [step, setStep] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const thread = useRef<HTMLDivElement>(null)

  const skin = skins[channel]
  const current = d.steps[step]

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const el = thread.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [msgs, typing])

  const send = () => {
    if (!current || typing) return
    const s = current
    setStep((n) => n + 1)
    setMsgs((m) => [...m, { from: "me", text: s.chip }])
    setTyping(true)
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches
    timer.current = setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { from: "bot", text: s.reply, card: "card" in s ? (s.card as "menu" | "summary") : undefined }])
    }, instant ? 0 : 900)
  }

  const reset = () => {
    clearTimeout(timer.current)
    setStep(0)
    setMsgs([])
    setTyping(false)
  }

  return (
    <section id="demo" className="scroll-mt-10 px-[clamp(16px,4vw,56px)] py-[clamp(80px,14vh,160px)] text-ink">
      <Reveal className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-[clamp(32px,6vw,96px)]">
        <div>
          <p className="fade-up font-display text-lg uppercase tracking-wide">✦ {d.eyebrow}</p>
          <h2 className="fade-up mt-3 font-display text-[clamp(3.5rem,9vw,8rem)] uppercase leading-[0.85]" style={{ transitionDelay: "0.08s" }}>{d.title}</h2>
          <p className="fade-up mt-5 max-w-md text-lg text-ink/75" style={{ transitionDelay: "0.16s" }}>{d.lede}</p>

          <div className="fade-up mt-8 inline-flex rounded-full border border-ink/20 p-1" role="tablist" style={{ transitionDelay: "0.22s" }}>
            {(["instagram", "whatsapp"] as const).map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={channel === c}
                onClick={() => setChannel(c)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${channel === c ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"}`}
              >
                {d.channels[c]}
              </button>
            ))}
          </div>

          <div className="fade-up mt-8 min-h-28" style={{ transitionDelay: "0.28s" }}>
            {current ? (
              <>
                <p className="mb-3 text-xs uppercase tracking-[0.25em] text-ink/60">{d.next}</p>
                <button
                  onClick={send}
                  disabled={typing}
                  className={`rounded-full border-2 bg-transparent px-6 py-3 text-left font-semibold transition-colors disabled:opacity-40 ${skin.chip}`}
                >
                  {current.chip}
                </button>
              </>
            ) : (
              <p className="text-ink/75">{d.done}</p>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink/60">
            <button onClick={reset} className="underline underline-offset-4 hover:text-ink">{d.reset}</button>
            <span>{d.note}</span>
          </div>
        </div>

        {/* Teléfono */}
        <div className="fade-up mx-auto w-full max-w-[340px]" style={{ transitionDelay: "0.12s" }}>
          <div className="rounded-[2.6rem] bg-ink p-2.5 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.55)]">
            <div className={`flex h-[600px] flex-col overflow-hidden rounded-[2.1rem] ${skin.bg}`}>
              <div className={`flex items-center gap-3 px-5 py-4 ${skin.head}`}>
                <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white/25 text-sm font-black">CA</span>
                <div className="leading-tight">
                  <p className="font-semibold">{d.business}</p>
                  <p className="text-xs opacity-85">{typing ? d.typing : d.status}</p>
                </div>
              </div>
              <div ref={thread} aria-live="polite" className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4 text-[15px]">
                {msgs.map((m, i) => (
                  <div key={i} className={`flex max-w-[86%] flex-col gap-2 ${m.from === "me" ? "self-end" : "self-start"}`}>
                    <p className={`rounded-2xl px-3.5 py-2 leading-snug ${m.from === "me" ? skin.mine : skin.theirs}`}>{m.text}</p>
                    {m.card === "menu" && (
                      <div className="rounded-2xl border border-ink/10 bg-white p-3 text-ink shadow-sm">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink/60">{d.menuTitle}</p>
                        {d.menu.map((it) => (
                          <p key={it.name} className="flex justify-between gap-4 border-t border-ink/10 py-1.5 first:border-t-0"><span>{it.name}</span><b>{it.price}</b></p>
                        ))}
                      </div>
                    )}
                    {m.card === "summary" && (
                      <div className="rounded-2xl border border-ink/10 bg-white p-3 text-ink shadow-sm">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink/60">{d.summaryTitle}</p>
                        {d.summaryLines.map((l) => <p key={l} className="py-0.5">{l}</p>)}
                        <p className="mt-2 border-t border-ink/10 pt-2 font-bold" style={{ color: skin.accent }}>{d.summaryTotal}</p>
                      </div>
                    )}
                  </div>
                ))}
                {typing && (
                  <p aria-hidden className={`self-start rounded-2xl px-4 py-2 tracking-widest ${skin.theirs}`}>···</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
