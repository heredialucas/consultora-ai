/** Marca un bloque para revelar sus `.fade-up` al entrar en pantalla (lo activa <Reveals />). */
export default function Reveal({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "article" }) {
  return <Tag className={`reveal ${className}`}>{children}</Tag>
}
