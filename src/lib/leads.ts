"use server"

import es from "@/dictionaries/es.json"
import { leadPriority, leadQuestions, type LeadAnswers } from "@/config/leadForm"
import { appendRow, sheetsConfigured } from "@/lib/sheets"
import { sendServerEvent } from "@/lib/ga-server"

export type LeadInput = LeadAnswers & { origen: string; idioma: string; trampa?: string }
export type LeadResult = { ok: boolean; saved: boolean }

const clip = (s: unknown, max: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max)

// Guarda el lead en la planilla de leads ("Nodo IA · Leads" en Drive) con la API de Google Sheets y una cuenta de servicio
// (ver src/lib/sheets.ts). Si esas variables faltan y está LEADS_WEBHOOK_URL, usa la Web App de Apps Script.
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

  // Conversión principal en GA4: se manda desde acá y no desde el navegador, así cuenta todos los leads
  // (también los de navegadores que bloquean Analytics). Ver docs/medicion.md.
  await sendServerEvent("generate_lead", {
    metodo: "formulario_whatsapp",
    prioridad: row.Prioridad,
    rubro: answers.rubro,
    objetivo: answers.objetivo,
    idioma: input.idioma === "en" ? "en" : "es",
  })

  if (sheetsConfigured()) {
    try {
      await appendRow("Leads", row)
      return { ok: true, saved: true }
    } catch (err) {
      // Queda en los logs de Vercel: "token 400" es la clave o el mail; "encabezados 403" es que la planilla
      // no está compartida con la cuenta de servicio; "404" es el id de la planilla o el nombre de la pestaña.
      console.warn("[leads] La planilla no guardó el lead", err instanceof Error ? err.message : err)
      return { ok: true, saved: false }
    }
  }

  const url = process.env.LEADS_WEBHOOK_URL
  if (!url) {
    console.warn("[leads] Faltan las variables de la planilla: el lead no se guardó")
    return { ok: true, saved: false }
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null
    const saved = Boolean(res.ok && data?.ok)
    // Si la Web App no está abierta a "Cualquier persona", Google responde con su página de inicio de sesión.
    if (!saved) console.warn("[leads] La Web App no guardó el lead", { status: res.status, json: data !== null })
    return { ok: true, saved }
  } catch (err) {
    console.warn("[leads] No se pudo llamar a la Web App", err instanceof Error ? err.message : err)
    return { ok: true, saved: false }
  }
}
