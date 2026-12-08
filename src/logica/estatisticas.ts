import { melhores, semana } from './jogo'
import { contaComoTreino, dia } from './liberacao'
import type { Sessao } from './sessao'

const encerradas = (sessoes: Sessao[]) => sessoes.filter((s) => s.fim).sort((a, b) => a.inicio - b.inicio)

/** A série mais pesada de cada treino em que o exercício apareceu. */
export function historicoDeCarga(sessoes: Sessao[], exercicioId: string) {
  return encerradas(sessoes).flatMap((s) => {
    const series = s.series.filter((x) => x.exercicioId === exercicioId)
    if (!series.length) return []
    const maior = series.reduce((a, b) => (b.carga > a.carga || (b.carga === a.carga && b.reps > a.reps) ? b : a))
    return [{ data: s.inicio, carga: maior.carga, reps: maior.reps }]
  })
}

/** Meio-dia local, deslocado em dias: não escorrega com horário de verão. */
const deslocar = (ms: number, dias: number) => {
  const d = new Date(ms)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + dias)
  return d.getTime()
}

const segunda = (ms: number) => deslocar(ms, -((new Date(ms).getDay() + 6) % 7))

/** Carga × repetições somadas por semana, da mais antiga para a atual. */
export function volumeSemanal(sessoes: Sessao[], agora: number, semanas = 8) {
  return Array.from({ length: semanas }, (_, i) => {
    const inicio = deslocar(segunda(agora), (i - semanas + 1) * 7)
    const kg = encerradas(sessoes)
      .filter((s) => semana(s.inicio) === semana(inicio))
      .reduce((t, s) => t + s.series.reduce((n, x) => n + x.carga * x.reps, 0), 0)
    return { inicio, kg }
  })
}

/** Dias das últimas semanas, de segunda a domingo, uma semana após a outra. */
export function frequencia(sessoes: Sessao[], agora: number, semanas = 12) {
  const treinados = new Set(sessoes.filter(contaComoTreino).map((s) => dia(s.inicio)))
  const primeiro = deslocar(segunda(agora), -(semanas - 1) * 7)
  return Array.from({ length: semanas * 7 }, (_, i) => {
    const data = deslocar(primeiro, i)
    return { data, treinou: treinados.has(dia(data)), futuro: dia(data) > dia(agora) }
  })
}

/** Maior carga de cada exercício (com o mínimo de repetições) e quando foi feita. */
export function recordesPessoais(sessoes: Sessao[]) {
  const lista = encerradas(sessoes)
  return [...melhores(lista)].map(([exercicioId, carga]) => ({
    exercicioId,
    carga,
    data: lista.find((s) => melhores([s]).get(exercicioId) === carga)!.inicio,
  }))
}
