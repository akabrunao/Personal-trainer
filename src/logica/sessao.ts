import { exercicios } from '../data/exercicios'
import { sequenciaSemanal } from '../data/ficha'
import type { IdTreino, Prescricao, Treino } from '../data/tipos'
import { sugerir, type Sugestao } from './progressao'

export interface SerieFeita {
  exercicioId: string
  carga: number
  reps: number
  em: number
}

export interface Sessao {
  id?: number
  treinoId: IdTreino
  inicio: number
  fim?: number
  /** Cópia da ficha no dia: ela muda a cada desbloqueio. */
  itens: Prescricao[]
  /** Ordem dos exercícios neste treino; muda com "Trocar ordem". */
  ordem: string[]
  series: SerieFeita[]
  descanso?: { ate: number }
}

export const novaSessao = (treino: Treino, agora: number): Sessao => ({
  treinoId: treino.id,
  inicio: agora,
  itens: treino.itens.map((i) => ({ ...i })),
  ordem: treino.itens.map((i) => i.exercicioId),
  series: [],
})

export const exercicio = (id: string) => exercicios.find((e) => e.id === id)!

export const prescricao = (s: Sessao, exercicioId: string): Prescricao =>
  s.itens.find((i) => i.exercicioId === exercicioId)!

export const seriesDe = (s: Sessao, exercicioId: string) => s.series.filter((x) => x.exercicioId === exercicioId)

export const pendentes = (s: Sessao) => s.ordem.filter((id) => seriesDe(s, id).length < prescricao(s, id).series)

/** O exercício atual é sempre o primeiro pendente na ordem. */
export const atual = (s: Sessao): string | undefined => pendentes(s)[0]

/** Traz o escolhido para agora; o que estava na vez passa a ser o próximo. */
export function trocar(s: Sessao, escolhido: string): Sessao {
  const naVez = atual(s)
  if (!naVez || escolhido === naVez || !pendentes(s).includes(escolhido)) return s
  const ordem = s.ordem.filter((id) => id !== escolhido)
  ordem.splice(ordem.indexOf(naVez), 0, escolhido)
  return { ...s, ordem }
}

export function registrar(s: Sessao, carga: number, reps: number, agora: number): Sessao {
  const id = atual(s)
  if (!id) return s
  const nova: Sessao = { ...s, series: [...s.series, { exercicioId: id, carga, reps, em: agora }] }
  const acabou = pendentes(nova).length === 0
  return {
    ...nova,
    fim: acabou ? agora : undefined,
    descanso: acabou ? undefined : { ate: agora + prescricao(s, id).descansoSeg * 1000 },
  }
}

export const desfazer = (s: Sessao): Sessao => ({ ...s, series: s.series.slice(0, -1), fim: undefined, descanso: undefined })

/** Segue A, B, A em ciclo, contando os treinos já encerrados (faltar um dia não pula o B). */
export const proximoTreino = (treinosFeitos: number): IdTreino =>
  sequenciaSemanal[treinosFeitos % sequenciaSemanal.length]

/** Depois da 1ª série repete a anterior; antes dela, usa a sugestão de progressão. */
export function valoresIniciais(sessoes: Sessao[], s: Sessao, exercicioId: string): Sugestao {
  const nesta = seriesDe(s, exercicioId).at(-1)
  if (nesta) return { carga: nesta.carga, reps: nesta.reps, motivo: 'igual à série anterior' }
  const anteriores = sessoes.filter((x) => x.id !== s.id)
  return sugerir(anteriores, exercicioId, exercicio(exercicioId).incrementoKg, prescricao(s, exercicioId).repsMin)
}
