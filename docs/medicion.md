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

Cada botón abre WhatsApp con un mensaje escrito que termina con un código de origen:
`web-contacto`, `web-menu`, `web-proyecto-<id>`. Anotarlo en la planilla de contactos.

## UTM

Minúsculas y guiones. `utm_source`: instagram, linkedin, whatsapp, email, google, referido.
`utm_medium`: social, dm, cpc, email, referral. `utm_campaign`: aaaa-mm_tema.
