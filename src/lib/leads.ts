"use server"

import es from "@/dictionaries/es.json"
import { leadPriority, leadQuestions, type LeadAnswers } from "@/config/leadForm"

export type LeadInput = LeadAnswers & { origen: string; idioma: string; trampa?: string }
export type LeadResult = { ok: boolean; saved: boolean }

const clip = (s: unknown, max: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max)

// Guarda el lead en la planilla "Nodo IA · Leads" a través de la Web App de Apps Script
// (ver docs/leads-apps-script.gs). La URL vive solo en el servidor, en LEADS_WEBHOOK_URL.
// La persona termina en WhatsApp con el resumen: el nombre y el número llegan con el chat, así que acá
// solo se guardan las respuestas para tener la cuenta y la prioridad. Sin la variable igual funciona, pero no se guarda.
export async function saveLead(input: LeadInput): Promise<LeadResult> {
  // Campo oculto: si viene lleno es un robot. Se le responde "ok" para no darle pistas.
  if (input.trampa) return { ok: true, saved: false }

  const q = es.lead.questions
  const answers = {} as LeadAnswers
  for (const { id, options } of leadQuestions) {
    const v = input[id]
    if (!(options as readonly string[]).includes(v)) return { ok: false, saved: false }
    answers[id] = v
  }

  const label = <K extends keyof LeadAnswers>(id: K) =>
    (q[id].options as Record<string, string>)[answers[id]]

  const row = {
    Nombre: "",
    Contacto: "Por WhatsApp (ver chat)",
    Rubro: label("rubro"),
    "Qué quiere automatizar": label("objetivo"),
    Presupuesto: label("presupuesto"),
    "Para cuándo": label("plazo"),
    Prioridad: leadPriority(answers),
    Canal: "Formulario web",
    Origen: clip(input.origen, 80) || "directo",
    Estado: "Nuevo",
    Notas: input.idioma === "en" ? "Completó el formulario en inglés" : "",
  }

  const url = process.env.LEADS_WEBHOOK_URL
  if (!url) return { ok: true, saved: false }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null
    const saved = Boolean(res.ok && data?.ok)
    // Si la Web App no está abierta a "Cualquier persona", Google responde con su página de inicio de sesión
    // (no JSON) y la fila no se guarda. Este aviso queda en los logs de Vercel para verlo enseguida.
    if (!saved) console.warn("[leads] La planilla no guardó el lead", { status: res.status, url: res.url.split("?")[0], json: data !== null })
    return { ok: true, saved }
  } catch (err) {
    console.warn("[leads] No se pudo llamar a la planilla", err instanceof Error ? err.message : err)
    return { ok: true, saved: false }
  }
}
