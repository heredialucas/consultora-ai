"use client"

import { useState, useTransition } from "react"
import { useI18n } from "@/dictionaries/provider"
import { sendMail } from "@/lib/mail"
import { track } from "@/lib/track"

// Formulario de mail al pie: nombre, email y mensaje. Lo manda Resend desde el servidor (lib/mail.ts).
export default function MailForm() {
  const { dict: { mail: dict } } = useI18n()
  const [state, setState] = useState<"idle" | "ok" | "error">("idle")
  const [pending, startTransition] = useTransition()

  const submit = (form: FormData) => {
    setState("idle")
    startTransition(async () => {
      const res = await sendMail({
        nombre: String(form.get("nombre") ?? ""),
        email: String(form.get("email") ?? ""),
        mensaje: String(form.get("mensaje") ?? ""),
        trampa: String(form.get("empresa_web") ?? ""),
      }).catch(() => ({ ok: false }))
      setState(res.ok ? "ok" : "error")
      track(res.ok ? "mail_form_submit" : "mail_form_error")
    })
  }

  const field = "rounded-2xl border border-ink/20 bg-transparent px-5 py-4 text-base text-ink outline-none focus:border-ink"

  if (state === "ok") return <p role="status" className="mt-8 max-w-xl text-lg">{dict.ok}</p>

  return (
    <form action={submit} className="mt-8 flex w-full max-w-xl flex-col gap-4 text-left" data-track-view="section" data-track-id="formulario-mail">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-ink/70">
          {dict.name}
          <input name="nombre" required maxLength={80} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-2 text-sm text-ink/70">
          {dict.email}
          <input name="email" type="email" required maxLength={120} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm text-ink/70">
        {dict.message}
        <textarea name="mensaje" required minLength={5} maxLength={3000} rows={4} className={`${field} resize-y`} />
      </label>
      <input name="empresa_web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <button type="submit" disabled={pending} className="mt-2 self-start rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-opacity hover:opacity-80 disabled:opacity-50">
        {pending ? dict.sending : dict.submit}
      </button>
      {state === "error" && <p role="alert" className="text-sm text-red-700">{dict.error}</p>}
    </form>
  )
}
