// Hornea el duotono de las fotos del equipo (antes era CSS en tiempo real:
// filter: grayscale(1) contrast(1.2) + capa mix-blend-mode: multiply con el color de cada uno).
// Originales en assets/team/, salida en public/team/<id>-duo.jpg (nombre nuevo: evita que el optimizador de imágenes sirva la versión cacheada). Uso: node scripts/bake-team.mjs
import { createRequire } from "node:module"
import { dirname } from "node:path"

const require = createRequire(import.meta.url)
// sharp viene con Next (pnpm no lo expone en la raíz): se resuelve desde next.
const sharp = require(require.resolve("sharp", { paths: [dirname(require.resolve("next/package.json"))] }))

// Mismos colores que src/config/team.ts
const team = { alejo: "#ff7a2f", lucas: "#2f5bff" }
const lum = [0.2126, 0.7152, 0.0722] // matriz de grayscale(1) de CSS

for (const [id, hex] of Object.entries(team)) {
  const tint = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  // 1) gris en los 3 canales + contraste 1.2 alrededor del medio (igual que contrast() de CSS)
  const gray = await sharp(`assets/team/${id}.jpg`).removeAlpha().recomb([lum, lum, lum]).linear(1.2, 128 * (1 - 1.2)).png().toBuffer()
  // 2) multiply con el color (canal × tinte)
  await sharp(gray).linear(tint, [0, 0, 0]).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/team/${id}-duo.jpg`)
  const meta = await sharp(`public/team/${id}-duo.jpg`).metadata()
  console.log(id, `${meta.width}x${meta.height}`, meta.channels, "canales")
}
