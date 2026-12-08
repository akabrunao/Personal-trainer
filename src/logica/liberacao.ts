import { INTERVALO_DESBLOQUEIO_DIAS, MIN_TREINOS_PARA_DESBLOQUEAR, filaDesbloqueio } from '../data/desbloqueio'
import type { Articulacao } from '../data/tipos'
import { compativel } from './ficha'
import type { Sessao } from './sessao'

export interface Desbloqueado {
  exercicioId: string
  em: number
  visto: boolean
}

/** Número do dia no calendário local, para a hora do treino não atrasar a contagem. */
export const dia = (ms: number) => {
  const d = new Date(ms)
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)
}

/** Só conta treino encerrado com pelo menos metade das séries. */
export const contaComoTreino = (s: Sessao) =>
  s.fim !== undefined && s.series.length * 2 >= s.itens.reduce((n, i) => n + i.series, 0)

export function estadoDaLiberacao(
  sessoes: Sessao[],
  desbloqueados: Desbloqueado[],
  agora: number,
  restricoes: Articulacao[] = [],
) {
  const proximo = filaDesbloqueio.find(
    (d) => !desbloqueados.some((x) => x.exercicioId === d.exercicioId) && compativel(d.exercicioId, restricoes),
  )?.exercicioId
  const validos = sessoes.filter(contaComoTreino)
  const marco = desbloqueados.length
    ? Math.max(...desbloqueados.map((d) => d.em))
    : validos.length
      ? Math.min(...validos.map((s) => s.inicio))
      : agora

  const contar = (de: number, ate: number) => validos.filter((s) => dia(s.inicio) >= de && dia(s.inicio) <= ate).length
  // Vale a meta cumprida nas 2 primeiras semanas (mesmo abrindo o app depois) ou nas 2 mais recentes.
  const noPeriodo = contar(dia(marco), dia(marco) + INTERVALO_DESBLOQUEIO_DIAS)
  const recentes = contar(Math.max(dia(marco), dia(agora) - INTERVALO_DESBLOQUEIO_DIAS), dia(agora))
  const treinosFeitos = noPeriodo >= MIN_TREINOS_PARA_DESBLOQUEAR ? noPeriodo : recentes
  const diasRestantes = Math.max(0, dia(marco) + INTERVALO_DESBLOQUEIO_DIAS - dia(agora))
  const liberar = proximo !== undefined && diasRestantes === 0 && treinosFeitos >= MIN_TREINOS_PARA_DESBLOQUEAR

  return { proximo, diasRestantes, treinosFeitos, liberar }
}
