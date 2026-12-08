import { exercicios } from '../data/exercicios'
import { sequenciaSemanal, treinos } from '../data/ficha'
import type { IdTreino, Prescricao } from '../data/tipos'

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
  /** Ordem dos exercícios neste treino; muda com "Trocar ordem". */
  ordem: string[]
  series: SerieFeita[]
  descanso?: { ate: number }
}

export const novaSessao = (treinoId: IdTreino, agora: number): Sessao => ({
  treinoId,
  inicio: agora,
  ordem: treinos[treinoId].itens.map((i) => i.exercicioId),
  series: [],
})

export const exercicio = (id: string) => exercicios.find((e) => e.id === id)!

export const prescricao = (s: Sessao, exercicioId: string): Prescricao =>
  treinos[s.treinoId].itens.find((i) => i.exercicioId === exercicioId)!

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

/** Carga e repetições iniciais: as da última série deste exercício, se houver. */
export function valoresIniciais(sessoes: Sessao[], s: Sessao, exercicioId: string) {
  const anteriores = [...sessoes].filter((x) => x.id !== s.id).sort((a, b) => a.inicio - b.inicio)
  const ultima = [...anteriores, s].flatMap((x) => seriesDe(x, exercicioId)).at(-1)
  return { carga: ultima?.carga ?? 0, reps: ultima?.reps ?? prescricao(s, exercicioId).repsMin }
}
