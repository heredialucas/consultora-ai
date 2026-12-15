"use server"

import { site } from "@/config/site"

export type MailInput = { nombre: string; email: string; mensaje: string; trampa?: string }
export type MailResult = { ok: boolean }

const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max)
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Formulario "Dejanos un mensaje": manda un mail con Resend (https://resend.com) al correo de contacto.
// Variables en Vercel:
//   RESEND_API_KEY  la clave de la API de Resend (obligatoria)
//   CONTACT_FROM    remitente; hasta verificar un dominio propio en Resend se usa onboarding@resend.dev,
//                   que solo puede mandar al mail con el que se creó la cuenta de Resend
//   CONTACT_TO      destinatario; si falta va a site.contact.email
export async function sendMail(input: MailInput): Promise<MailResult> {
  if (input.trampa) return { ok: true }
  const nombre = clip(input.nombre, 80)
  const email = clip(input.email, 120)
  const mensaje = clip(input.mensaje, 3000)
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || mensaje.length < 5) return { ok: false }

  const key = process.env.RESEND_API_KEY
  if (!key) return { ok: false }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Alejo & Lucas <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || site.contact.email],
        reply_to: email,
        subject: `Nuevo mensaje de la web: ${nombre}`,
        text: `Nombre: ${nombre}\nEmail: ${email}\n\n${mensaje}`,
        html: `<p><b>Nombre:</b> ${esc(nombre)}<br><b>Email:</b> ${esc(email)}</p><p>${esc(mensaje).replace(/\n/g, "<br>")}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    })
    return { ok: res.ok }
  } catch {
    return { ok: false }
  }
}
