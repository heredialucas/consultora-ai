# Consultora IA — landing (nombre provisorio)

```bash
pnpm install
pnpm dev        # http://localhost:3000 → redirige a /es o /en
pnpm build && pnpm start
```

## Dónde cambiar cosas
- Marca, dominio y contacto: `src/config/site.ts`
- Socios, fotos y colores del hero: `src/config/team.ts` (fotos en `public/team/`)
- Proyectos del abanico (izquierda, centro, derecha): `src/config/projects.ts`
- Textos ES/EN: `src/dictionaries/{es,en}.json`
- Spec y mecánica de animación: `docs/specs/landing.md`

## Videos de proyectos (HyperFrames)
Cada proyecto tiene su composición en `videos/<dg|whatsapp|nutri>/index.html`. Para editar y volver a exportar (Node ≥ 22.19 y FFmpeg):

```bash
cd videos/dg
npx hyperframes@0.10.44 preview --background   # editar en Studio
npx hyperframes@0.10.44 check
npx hyperframes@0.10.44 render -o renders/dg.mp4 -w 2
cd ../..
ffmpeg -y -i videos/dg/renders/dg.mp4 -vf scale=720:960:flags=lanczos -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an public/videos/dg.mp4
ffmpeg -y -i public/videos/dg.mp4 -frames:v 1 -q:v 4 public/videos/dg.jpg
```

Las skills oficiales de GSAP (MIT) están en `.claude/skills/`.
