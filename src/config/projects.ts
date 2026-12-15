export type ProjectId = "dg-autopartes" | "whatsapp" | "nutri-app"

export type Project = {
  id: ProjectId
  /** Loop mudo 3:4 renderizado con HyperFrames desde videos/<carpeta>/ (ver README). */
  video: string
  /** Primer frame del video (portada), se ve mientras carga y con reduced motion. */
  poster: string
  accent: string
  inDevelopment?: boolean
}

// Orden = posición en el abanico: izquierda, centro (destacado), derecha.
export const projects: [Project, Project, Project] = [
  { id: "dg-autopartes", video: "/videos/dg.mp4", poster: "/videos/dg.jpg", accent: "#00a3d9" },
  { id: "whatsapp", video: "/videos/whatsapp.mp4", poster: "/videos/whatsapp.jpg", accent: "#25d366", inDevelopment: true },
  { id: "nutri-app", video: "/videos/nutri.mp4", poster: "/videos/nutri.jpg", accent: "#8b6cff" },
]
