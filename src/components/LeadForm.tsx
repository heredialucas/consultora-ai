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

// Una pregunta a la vez: 4 opciones con un toque cada una y al final nombre y contacto.
// Al enviar guarda el lead en la planilla y lleva a /[lang]/gracias, que cuenta como conversión en Vercel Analytics.
export default function LeadForm() {
  const { locale, dict: { lead: dict } } = useI18n()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<LeadAnswers>>({})
  const [error, setError] = useState(false)
  const [pending, startTransition] = useTransition()
  const started = useRef(false)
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

  const submit = (form: FormData) => {
    const a = answers as LeadAnswers
    const nombre = String(form.get("nombre") ?? "").trim()
    const contacto = String(form.get("contacto") ?? "").trim()
    setError(false)
    startTransition(async () => {
      const res = await saveLead({ ...a, nombre, contacto, origen: origin(), idioma: locale, trampa: String(form.get("empresa_web") ?? "") })
      if (!res.ok) {
        setError(true)
        return
      }
      const opt = (id: LeadQuestionId) => (dict.questions[id].options as Record<string, string>)[a[id]].toLowerCase()
      const text = dict.waSummary
        .replace("{name}", nombre)
        .replace("{rubro}", opt("rubro"))
        .replace("{objetivo}", opt("objetivo"))
        .replace("{presupuesto}", opt("presupuesto"))
        .replace("{plazo}", opt("plazo"))
      sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify({ wa: whatsappHref(text, "web-formulario") }))
      track("lead_submit", { prioridad: leadPriority(a), guardado: res.saved ? "si" : "no" })
      router.push(`/${locale}/gracias`)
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
        <form action={submit} className="mt-8 flex flex-col gap-4">
          <p className="font-display text-[clamp(2rem,5vw,3rem)] uppercase leading-none">{dict.contactQ}</p>
          <label className="flex flex-col gap-2 text-sm text-ink/70">
            {dict.name}
            <input name="nombre" required maxLength={80} autoComplete="name" className="rounded-2xl border border-ink/20 bg-transparent px-5 py-4 text-base text-ink outline-none focus:border-ink" />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink/70">
            {dict.contact}
            <input name="contacto" required minLength={6} maxLength={120} autoComplete="tel" className="rounded-2xl border border-ink/20 bg-transparent px-5 py-4 text-base text-ink outline-none focus:border-ink" />
          </label>
          <input name="empresa_web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <button type="submit" disabled={pending} className="mt-2 rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-opacity hover:opacity-80 disabled:opacity-50">
            {pending ? dict.sending : dict.submit}
          </button>
          <p className="text-xs text-ink/50">{dict.privacy}</p>
          {error && <p role="alert" className="text-sm text-red-700">{dict.error}</p>}
        </form>
      )}
    </div>
  )
}
