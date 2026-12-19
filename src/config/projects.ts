export type ProjectId = "dg-autopartes" | "whatsapp" | "instagram" | "nutri-app"

export type Project = {
  id: ProjectId
  /** Loop mudo 3:4 renderizado con HyperFrames desde videos/<carpeta>/ (ver README). */
  video: string
  /** Primer frame del video (portada), se ve mientras carga y con reduced motion. */
  poster: string
  accent: string
}

// Orden = posición en el abanico: izquierda, dos centrales destacadas (WhatsApp e Instagram), derecha.
export const projects: [Project, Project, Project, Project] = [
  { id: "dg-autopartes", video: "/videos/dg.mp4", poster: "/videos/dg.webp", accent: "#00a3d9" },
  { id: "whatsapp", video: "/videos/whatsapp.mp4", poster: "/videos/whatsapp.webp", accent: "#25d366" },
  { id: "instagram", video: "/videos/instagram.mp4", poster: "/videos/instagram.webp", accent: "#e1306c" },
  { id: "nutri-app", video: "/videos/nutri.mp4", poster: "/videos/nutri.webp", accent: "#8b6cff" },
]
