# Medición

## Herramientas

- **Vercel Web Analytics**: visitas, fuentes, UTM, país y dispositivo. Se activa en el proyecto de Vercel (Analytics → Enable); el componente ya está en el layout.
- **Vercel Speed Insights**: velocidad real. Se activa en Vercel (Speed Insights → Enable).
- **Google Analytics 4**: eventos y conversiones. Se carga solo si existe `NEXT_PUBLIC_GA_ID` (G-XXXX).

## Eventos (GA4)

| Evento | Cuándo | Parámetros | Conversión |
|---|---|---|---|
| cta_whatsapp_click | Click en un botón de WhatsApp | ubicacion (contacto, menu, proyecto), proyecto | Sí |
| cta_email_click | Click en el mail | ubicacion | No |
| booking_click | Click en "Agendá una llamada" (pendiente) | ubicacion | Sí |
| section_view | Proyectos, Servicios o Contacto a la vista 2 s | seccion, idioma | No |
| project_view | Un proyecto a la vista 2 s | proyecto, idioma | No |
| service_view | Un servicio a la vista 2 s | servicio (servicio-1 a servicio-4), idioma | No |
| scroll_75 | Bajan el 75% de la página | idioma | No |
| language_switch | Cambian ES/EN | de, a | No |

En GA4: Administrar → Eventos → marcar `cta_whatsapp_click` (y `booking_click` cuando exista) como evento clave.

## WhatsApp

Cada botón abre WhatsApp con un mensaje escrito que termina con una línea "Ref:" con el origen:
`web-contacto`, `web-menu`, `web-proyecto-<id>`. Anotarlo en la planilla de contactos.

## UTM

Minúsculas y guiones. `utm_source`: instagram, linkedin, whatsapp, email, google, referido.
`utm_medium`: social, dm, cpc, email, referral. `utm_campaign`: aaaa-mm_tema.

## Clicks medidos sin GA4

Los botones de WhatsApp y mail no van directo a wa.me o mailto: pasan por `/[lang]/ir/[destino]`
(por ejemplo `/es/ir/whatsapp-proyecto-dg-autopartes`). Esa página registra una visita en Vercel
Web Analytics, que es gratis en Hobby, y enseguida abre el destino. En el panel de Analytics, la
lista de páginas muestra cuántos clicks tuvo cada botón. Los eventos propios (`track`) de Vercel
son de los planes pagos, por eso no se usan. GA4 queda opcional: solo se carga si existe
`NEXT_PUBLIC_GA_ID`.

| Página | Botón |
|---|---|
| /es/ir/whatsapp-contacto | WhatsApp al pie |
| /es/ir/whatsapp-menu | WhatsApp del menú |
| /es/ir/whatsapp-proyecto-<id> | "Quiero algo así" de cada proyecto |
| /es/ir/mail-contacto, /es/ir/mail-menu | Mail |

## Formulario de leads

Está en la sección de contacto, arriba de los botones de WhatsApp y mail. Hace una pregunta a la vez:

1. ¿Qué tipo de negocio tenés? (comercio, servicios, salud, gastronomía, industria, otro)
2. ¿Qué querés resolver primero? (WhatsApp, ventas, turnos, tareas internas, no sé)
3. ¿Cuánto pensás invertir? (menos de USD 500, 500 a 1.500, 1.500 a 5.000, más de 5.000, prefiero hablarlo)
4. ¿Para cuándo lo necesitás? (lo antes posible, 1 a 3 meses, averiguando)
5. Nombre y WhatsApp o mail.

Las opciones y los puntos están en `src/config/leadForm.ts`. La prioridad suma presupuesto (1 a 4) y apuro (1 a 3):
6 o más es **Alta**, 4 o 5 **Media**, menos **Baja**.

Al enviar:
- `saveLead` (`src/lib/leads.ts`) valida las respuestas y manda la fila a la Web App de Apps Script de la planilla
  con la API de Google Sheets y una cuenta de servicio (`src/lib/sheets.ts`). Variables en Vercel:
  `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` y, si cambia la planilla, `LEADS_SHEET_ID`.
  La planilla tiene que estar compartida con el mail de la cuenta de servicio como Editor.
  Si faltan, usa la Web App de Apps Script de `LEADS_WEBHOOK_URL` (`docs/leads-apps-script.gs`).
  Cuando una fila no se guarda queda un aviso `[leads]` en los logs de Vercel con el motivo.
- La persona llega a `/[lang]/gracias`: cada visita ahí es un lead en Vercel Analytics, y tiene un botón para seguir por
  WhatsApp con el resumen de sus respuestas ya escrito (origen `web-formulario`).
- Con GA4 activo también se envían `lead_start`, `lead_step` (paso, pregunta, respuesta) y `lead_submit` (prioridad),
  para ver en qué pregunta abandonan.

## Cambio: el formulario termina en WhatsApp

- Las 4 preguntas ya no piden nombre ni contacto. El último paso abre WhatsApp con las respuestas escritas
  (`ref web-formulario`) y guarda la fila en la planilla con Contacto "Por WhatsApp (ver chat)".
- `/[lang]/gracias` no sirve como conversión: en el celular WhatsApp suele abrirse en la misma pestaña y la persona
  nunca llega a esa página. La conversión es `generate_lead` (ver abajo).
- Se quitaron los botones "Agendar una llamada" y "Escribinos". El de WhatsApp es verde.

## Formulario de mail (Resend)

- `lib/mail.ts` manda nombre, email y mensaje con Resend. Variables en Vercel:
  `RESEND_API_KEY` (obligatoria), `CONTACT_FROM` (opcional, por defecto `onboarding@resend.dev`),
  `CONTACT_TO` (opcional, por defecto el mail de `site.ts`).
- Con `onboarding@resend.dev` Resend solo manda al mail de la cuenta de Resend. Con dominio propio
  verificado se cambia `CONTACT_FROM`.

## Google Tag Manager y GA4

- Tag Manager (`GTM-TPXBN4TQ`) se carga una vez en todas las páginas desde `site.analytics.gtm`.
- Cada evento de la web se manda al `dataLayer` como `{ event: nombre, ...datos }`.
- Para ver datos en Google Analytics hace falta el ID de medición de GA4 (`G-XXXX`). Hay dos caminos, usar uno solo:
  1. Recomendado: poner el `G-XXXX` en `site.analytics.ga4`. Los eventos llegan con todos sus datos sin tocar Tag Manager.
  2. En Tag Manager: etiqueta "Etiqueta de Google" con el `G-XXXX` en Todas las páginas, más una etiqueta
     "Google Analytics: evento de GA4" con nombre `{{Event}}` y un activador de evento personalizado con la expresión
     `cta_whatsapp_click|lead_start|lead_step|lead_submit|language_switch|mail_form_submit|mail_form_error|section_view|project_view|service_view|scroll_75`.
     Así los datos de cada evento no viajan solos: hay que mapearlos uno por uno. En este caso dejar `ga4` vacío.

## Microsoft Clarity

- Proyecto `ztmeg0upf5`, en `site.analytics.clarity` (se puede pisar con `NEXT_PUBLIC_CLARITY_ID`).
- Se carga una vez por página con `next/script` (`afterInteractive`), así no frena la carga.
- Sirve para ver mapas de calor, hasta dónde bajan y grabaciones de sesiones en clarity.microsoft.com. Los datos tardan unas 2 horas en aparecer.

## Conversión principal: `generate_lead` (desde el servidor)

- Cada lead que pasa por `saveLead` manda `generate_lead` a GA4 desde el servidor (`src/lib/ga-server.ts`, Measurement
  Protocol) con `metodo`, `prioridad`, `rubro`, `objetivo` e `idioma`. Así cuenta también a quien bloquea Analytics
  en su navegador (bloqueadores, navegadores con privacidad estricta). Si la persona tiene la cookie `_ga`, el evento
  se suma a su visita y se ve de qué fuente vino.
- Necesita `GA4_API_SECRET` en Vercel: GA4 → Administrar → Flujos de datos → el flujo web → Secretos de la API del
  Measurement Protocol → Crear. Sin la variable no se manda nada.
- En GA4 marcar `generate_lead` como evento clave (Administrar → Eventos clave). `lead_submit` queda para el embudo
  del navegador, junto con `lead_start` y `lead_step`.
- Cada evento de `track()` también va a Clarity como evento, para filtrar grabaciones (por ejemplo `lead_submit`).

## Píxel de Meta (opcional)

- Se carga solo si hay un ID en `site.analytics.metaPixel` o en `NEXT_PUBLIC_META_PIXEL_ID`. Cuenta `PageView` al entrar,
  `Lead` cuando alguien manda el formulario y `Contact` en los clicks a WhatsApp y el formulario de mail.
- El ID está en el Administrador de eventos de Meta, en el portfolio comercial donde está el píxel.
