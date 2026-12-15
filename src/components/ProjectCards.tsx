import { projects } from "@/config/projects"
import type { Dictionary } from "@/dictionaries"
import ProjectVideo from "./ProjectVideo"

const positions = ["card--left", "card--center", "card--right"] as const

// Pila de 3 tarjetas giradas que se abre en abanico cuando termina la entrada (html.is-ready).
// El título y el badge ya están en la portada del video; el texto queda para lectores de pantalla.
export default function ProjectCards({ dict, cursor }: { dict: Dictionary["projects"]; cursor: string }) {
  return (
    <div className="cards">
      {projects.map((p, i) => {
        const item = dict.items[p.id]
        return (
          <a
            key={p.id}
            href={`#proyecto-${p.id}`}
            data-cursor-text={cursor}
            className={`card ${positions[i]} block rounded-[clamp(10px,1.2vw,18px)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]`}
            style={{ transitionDelay: `${0.15 + i * 0.08}s` }}
          >
            <ProjectVideo src={p.video} poster={p.poster} accent={p.accent} />
            <span className="sr-only">
              {item.title}
              {p.inDevelopment && ` (${dict.inDevelopment})`}
            </span>
          </a>
        )
      })}
    </div>
  )
}
