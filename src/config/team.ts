export type Member = {
  id: string
  name: string
  /** Foto con el duotono ya horneado (gris + color): se genera con scripts/bake-team.mjs desde assets/team/. */
  photo: string
}

// Orden = orden en pantalla (izquierda → derecha) y en los textos: Alejo y Lucas.
export const team: Member[] = [
  { id: "alejo", name: "Alejo", photo: "/team/alejo-duo.jpg" },
  { id: "lucas", name: "Lucas", photo: "/team/lucas-duo.jpg" },
]
