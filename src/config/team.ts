export type Member = {
  id: string
  name: string
  photo: string
  /** Color del duotono de su foto. */
  tint: string
}

// Orden = orden en pantalla (izquierda → derecha) y en los textos: Alejo y Lucas.
export const team: Member[] = [
  { id: "alejo", name: "Alejo", photo: "/team/alejo.jpg", tint: "#ff7a2f" },
  { id: "lucas", name: "Lucas", photo: "/team/lucas.jpg", tint: "#2f5bff" },
]
