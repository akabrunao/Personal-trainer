import type { Sessao } from './sessao'

export interface Sugestao {
  carga: number
  reps: number
  motivo: string
}

const numero = (n: number) => n.toLocaleString('pt-BR')

/** As séries de um exercício num treino, com o que estava prescrito naquele dia. */
function execucoes(sessoes: Sessao[], exercicioId: string) {
  return [...sessoes]
    .sort((a, b) => a.inicio - b.inicio)
    .flatMap((s) => {
      const series = s.series.filter((x) => x.exercicioId === exercicioId)
      const p = s.itens.find((i) => i.exercicioId === exercicioId)
      return series.length && p ? [{ series, p }] : []
    })
}

type Execucao = ReturnType<typeof execucoes>[number]
const falhou = (e: Execucao) => e.series.some((s) => s.reps < e.p.repsMin)

/** Dupla progressão: primeiro as repetições sobem até o topo da faixa, depois a carga. */
export function sugerir(anteriores: Sessao[], exercicioId: string, incrementoKg: number, repsMin: number): Sugestao {
  const historico = execucoes(anteriores, exercicioId)
  const ultima = historico.at(-1)
  if (!ultima) return { carga: 0, reps: repsMin, motivo: 'primeira vez' }

  const { series, p } = ultima
  const final = series.at(-1)!

  if (series.length >= p.series && series.every((s) => s.reps >= p.repsMax)) {
    const carga = Math.min(...series.map((s) => s.carga)) + incrementoKg
    return { carga, reps: repsMin, motivo: `suba ${numero(incrementoKg)} kg` }
  }

  const penultima = historico.at(-2)
  if (penultima && falhou(ultima) && falhou(penultima)) {
    const carga = Math.max(0, final.carga - incrementoKg)
    return { carga, reps: repsMin, motivo: `reduza ${numero(incrementoKg)} kg` }
  }

  return { carga: final.carga, reps: final.reps, motivo: 'mantenha a carga' }
}
