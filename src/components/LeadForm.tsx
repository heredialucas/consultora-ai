"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useI18n } from "@/dictionaries/provider"
import { LEAD_STORAGE_KEY, leadPriority, leadQuestions, type LeadAnswers, type LeadQuestionId } from "@/config/leadForm"
import { saveLead } from "@/lib/leads"
import { whatsappHref } from "@/lib/contact"
import { track } from "@/lib/track"

// De dónde llegó la visita: utm_source si vino de una campaña, si no el sitio que la mandó.
function origin() {
  const params = new URLSearchParams(window.location.search)
  const utm = params.get("utm_source")
  if (utm) return `utm-${utm}`.slice(0, 80)
  try {
    const ref = document.referrer && new URL(document.referrer).hostname
    if (ref && ref !== window.location.hostname) return ref
  } catch {}
  return "directo"
}

// Una pregunta a la vez: 4 preguntas de un toque y al final un botón que abre WhatsApp con el resumen.
// No pide nombre ni contacto: llegan con el chat de WhatsApp.
export default function LeadForm() {
  const { locale, dict: { lead: dict } } = useI18n()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<LeadAnswers>>({})
  const [pending, startTransition] = useTransition()
  const started = useRef(false)
  const trap = useRef<HTMLInputElement>(null)
  const total = leadQuestions.length + 1
  const question = leadQuestions[step]

  const pick = (id: LeadQuestionId, value: string) => {
    if (!started.current) {
      started.current = true
      track("lead_start")
    }
    setAnswers((a) => ({ ...a, [id]: value }))
    track("lead_step", { paso: step + 1, pregunta: id, respuesta: value })
    setStep((s) => s + 1)
  }

  // Último paso: abre WhatsApp con el resumen ya escrito (en el mismo click, para que el navegador no lo
  // bloquee), guarda las respuestas en la planilla y lleva a /gracias, que cuenta como conversión.
  const send = () => {
    const a = answers as LeadAnswers
    const opt = (id: LeadQuestionId) => (dict.questions[id].options as Record<string, string>)[a[id]].toLowerCase()
    const text = dict.waSummary
      .replace("{rubro}", opt("rubro"))
      .replace("{objetivo}", opt("objetivo"))
      .replace("{presupuesto}", opt("presupuesto"))
      .replace("{plazo}", opt("plazo"))
    const wa = whatsappHref(text, "web-formulario")
    // Sin "noopener" en window.open porque así devuelve null siempre y no se puede saber si se bloqueó.
    const tab = window.open(wa, "_blank")
    if (tab) tab.opener = null
    sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify({ wa }))
    track("lead_submit", { prioridad: leadPriority(a) })
    startTransition(async () => {
      await saveLead({ ...a, origen: origin(), idioma: locale, trampa: trap.current?.value ?? "" }).catch(() => null)
      // Si el navegador bloqueó la pestaña nueva, se abre WhatsApp en esta.
      if (!tab) window.location.href = wa
      else router.push(`/${locale}/gracias`)
    })
  }

  const option = "rounded-2xl border border-ink/20 px-5 py-4 text-left text-base transition-colors hover:bg-ink hover:text-paper"

  return (
    <div className="mt-12 w-full max-w-xl text-left" data-track-view="section" data-track-id="formulario">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-ink/60">
        <span>{dict.step.replace("{n}", String(step + 1)).replace("{total}", String(total))}</span>
        {step > 0 && (
          <button type="button" onClick={() => setStep((s) => s - 1)} className="uppercase tracking-[0.2em] hover:text-ink">
            ← {dict.back}
          </button>
        )}
      </div>
      <div className="mt-3 h-0.5 w-full bg-ink/10" aria-hidden>
        <div className="h-full bg-ink transition-[width] duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      {question ? (
        <fieldset key={question.id} className="mt-8">
          <legend className="font-display text-[clamp(2rem,5vw,3rem)] uppercase leading-none">{dict.questions[question.id].q}</legend>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {question.options.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => pick(question.id, value)}
                aria-pressed={answers[question.id] === value}
                className={`${option} ${answers[question.id] === value ? "bg-ink text-paper" : ""}`}
              >
                {(dict.questions[question.id].options as Record<string, string>)[value]}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          <p className="font-display text-[clamp(2rem,5vw,3rem)] uppercase leading-none">{dict.sendQ}</p>
          <p className="text-base text-ink/70">{dict.sendText}</p>
          <input ref={trap} name="empresa_web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <button type="button" onClick={send} disabled={pending} className="mt-2 rounded-full bg-[#25D366] px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#0b2e17] transition-opacity hover:opacity-85 disabled:opacity-50">
            {pending ? dict.sending : dict.submit}
          </button>
        </div>
      )}
    </div>
  )
}
