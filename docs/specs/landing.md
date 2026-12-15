# Spec — Landing de la consultora de IA

## Objetivo
Landing ES/EN para la consultora de Alejo y Lucas con el lenguaje de movimiento de donmolinico.es
(intro, hero con zoom, cursor propio, abanico de 3 tarjetas, sticky y parallax) usando código, textos,
imágenes y marca propios. No se copia código, imágenes, logo ni texto de la referencia.

## Mecánica replicada (extraída de los bundles públicos de la referencia)
| Elemento | Referencia | Implementación |
|---|---|---|
| Curva | `cubic-bezier(.19,1,.22,1)` | `--ease-expo` / `expo.out` |
| Entrada | panel de color a pantalla completa con el logo → se encoge y queda como pestaña central del menú; al scrollear la pestaña se achica | `Header.tsx`: panel negro con las 2 fotos (Alejo \| Lucas) → GSAP interpola top/left/width/height/padding/gap hasta `.duo.is-docked`; `.is-collapsed` con scroll |
| Hero | tarjetas en abanico arriba + título gigante abajo con rótulos laterales | `Hero.tsx` + `ProjectCards.tsx`, abanico disparado por `html.is-ready` |
| Tarjetas | stack 12°/-30°/-14° → -14°/0°/14° ±100% X, 2 s; hover scale 1.1 (1 s) | `.cards` / `.card--*` (CSS) + `useInView` |
| Parallax | scale 1.1, y −offset%→+offset%, scrub | `ParallaxMedia` (ScrollTrigger) |
| Cursor | círculo + `data-cursor-text` | `Cursor` (`gsap.quickTo`) |
| Scroll | Lenis + GSAP | `lenis/react` en el ticker de GSAP |

## Decisiones
- Stack: Next 16.5 + React 19 + Tailwind 4 + GSAP 3.15 (`@gsap/react`, ScrollTrigger, SplitText) + Lenis 1.3. Sin framer-motion ni WebGL.
- CSS para transiciones disparadas por clase; GSAP solo para timeline de intro, SplitText y scrub.
- Paleta negro + crema; azul/naranja solo en las fotos (duotono por socio en `team.ts`). Fotos reales de ambos.
- Minimalista: sin botón "Explorar"; menú con 2 links por lado; un solo botón (contacto).
- Secciones: hero (tarjetas) → manifiesto → detalle de proyectos → servicios (tarjetas apiladas sticky, la anterior escala a 0.92 con scrub) → contacto.
- Menú con `mix-blend-difference` para leerse sobre cualquier fondo.
- Idioma: ambos diccionarios en el cliente (`I18nProvider`), cambio sin recarga con View Transitions + `history.replaceState`.
- Cursor: punto sin latencia (`quickSetter`), burbuja `quickTo` 0.18 s, sin estado de React ni mix-blend. Lenis `lerp: 0.14`.
- Tarjeta central = WhatsApp (destacada, escala 1.15, z-index superior). Se presenta como producto terminado y listo (sin badge "En desarrollo"). Sin métricas ni clientes inventados.
- Mobile (<768 px): en vez del abanico, cascada vertical: WhatsApp arriba al frente, DG al medio a la izquierda, nutri abajo a la derecha.
- Mobile (<640 px): menú hamburguesa en el lugar del idioma; panel negro a pantalla completa con cortina, links grandes, selector ES/EN y email. Esc cierra; Lenis se detiene mientras está abierto.
- Marca, dominio y contacto son placeholders en `src/config/site.ts`.
- Proyectos con video: un loop mudo de 8 s, 3:4, por proyecto, hecho con HyperFrames en `videos/{dg,whatsapp,nutri}/index.html`. Recrean la UI real de cada sistema (colores, menús y textos tomados del código) con datos de demo. Estructura: portada → toma 1 → toma 2 → portada, así el loop no se corta. Se exportan a 720×960, H.264 CRF 26, `+faststart`, sin audio (~140 KB c/u) más un póster (`public/videos/*.jpg`).
- `ProjectVideo`: marco oscuro tipo pantalla + barra fina de progreso del loop en el color del proyecto; video `object-contain` sin escalar (nunca recorta texto). Solo reproduce si está en pantalla (y activo, en la vitrina); con reduced motion queda el póster.
- Proyectos (escritorio ≥768 px): vitrina sticky. Video fijo a la izquierda; cada proyecto entra con cortina `clip-path` con scrub y el anterior se achica a 0.88 y se apaga; contador 01/03; números gigantes con contorno en parallax. Mobile: video propio por proyecto que se endereza (±5°) y crece de 0.78 a 1 con scrub.
- Abanico: separación `--spread` 116 % en escritorio (mobile sigue en 70 %).
- Fotos reales de Alejo y Lucas (desde el Escritorio, 900 px, sin metadatos) en `public/team/`.

## Criterios de aceptación
- El hero ocupa exactamente una pantalla (`h-svh`): el título "Automatizamos lo que te frena" se lee entero sin scrollear en cualquier dispositivo (probado 320×568 a 2560×1440, incluido celular horizontal). Las tarjetas se dimensionan por el alto libre (`container-type: size` + `cqh`) y nunca tapan el título.
- `pnpm build` y `pnpm lint` sin errores; `/` redirige a `/es` o `/en` según el navegador.
- Intro: fotos grandes al centro → el panel se encoge centrado a la pestaña del menú → abanico de tarjetas + título.
- Al scrollear la pestaña se achica y nunca vuelve al estado de intro.
- Mobile 390 px: links del menú ocultos (queda la pestaña y el idioma), abanico al 70 %, sin cursor propio.
- `prefers-reduced-motion`: sin intro, zoom, abanico animado ni smooth scroll.
- Lighthouse mobile local: Performance ≥ 90 (medido con vitrina y videos: 93, CLS 0), A11y/BP/SEO 100.
- Videos: `npx hyperframes check` sin errores en los 3 proyectos; solo se reproducen los visibles.

## Seguridad y datos
- Videos: UI recreada con datos inventados (Paciente A, Pedido #1042, etc.). Nunca datos de pacientes ni de clientes.
- Sin secretos ni variables de entorno. Sin analítica de terceros.

## Pendiente
Nombre/dominio final, contacto real (email/WhatsApp), validar textos de proyectos. Los videos tienen texto en español también en `/en` (falta la versión en inglés si se quiere).

## Rollback
Proyecto nuevo e independiente: borrar la rama `feat/landing` o la carpeta. Nada está desplegado.
