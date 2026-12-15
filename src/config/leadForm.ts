// Formulario de contacto de una pregunta a la vez. Los códigos de cada opción son fijos (los textos
// están en los diccionarios) y los puntos sirven para calcular la prioridad que va a la planilla.
// Donde el formulario deja el link de WhatsApp con el resumen para la página de gracias.
export const LEAD_STORAGE_KEY = "nodo-lead"

export const leadQuestions = [
  { id: "rubro", options: ["comercio", "servicios", "salud", "gastronomia", "industria", "otro"] },
  { id: "objetivo", options: ["whatsapp", "ventas", "turnos", "admin", "nose"] },
  { id: "presupuesto", options: ["menos500", "500a1500", "1500a5000", "mas5000", "hablar"] },
  { id: "plazo", options: ["ya", "1a3meses", "averiguando"] },
] as const

export type LeadQuestionId = (typeof leadQuestions)[number]["id"]
export type LeadAnswers = { [K in LeadQuestionId]: string }

const budgetPoints: Record<string, number> = { menos500: 1, "500a1500": 2, "1500a5000": 3, mas5000: 4, hablar: 2 }
const timingPoints: Record<string, number> = { ya: 3, "1a3meses": 2, averiguando: 1 }

// Alta: presupuesto real y apuro (ej. USD 1.500+ y "lo antes posible"). Baja: poco presupuesto y solo averiguando.
export function leadPriority(a: Pick<LeadAnswers, "presupuesto" | "plazo">): "Alta" | "Media" | "Baja" {
  const score = (budgetPoints[a.presupuesto] ?? 1) + (timingPoints[a.plazo] ?? 1)
  return score >= 6 ? "Alta" : score >= 4 ? "Media" : "Baja"
}
