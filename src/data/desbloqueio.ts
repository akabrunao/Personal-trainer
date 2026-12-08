import type { Desbloqueio } from './tipos'

export const INTERVALO_DESBLOQUEIO_DIAS = 14
export const MIN_TREINOS_PARA_DESBLOQUEAR = 4

/** Em ordem de liberação: do mais simples ao mais técnico, priorizando superiores. */
export const filaDesbloqueio: Desbloqueio[] = [
  { exercicioId: 'rosca-direta-halteres', treino: 'A', series: 2, repsMin: 10, repsMax: 12, descansoSeg: 60 },
  { exercicioId: 'triceps-polia', treino: 'A', series: 2, repsMin: 10, repsMax: 15, descansoSeg: 60 },
  { exercicioId: 'peck-deck', treino: 'B', series: 2, repsMin: 10, repsMax: 15, descansoSeg: 60 },
  { exercicioId: 'desenvolvimento-maquina', treino: 'A', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
  { exercicioId: 'panturrilha-em-pe', treino: 'B', series: 3, repsMin: 12, repsMax: 15, descansoSeg: 60 },
  { exercicioId: 'abdominal-maquina', treino: 'B', series: 2, repsMin: 12, repsMax: 15, descansoSeg: 60 },
  { exercicioId: 'supino-inclinado-halteres', treino: 'A', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
  { exercicioId: 'remada-unilateral', treino: 'A', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 },
  { exercicioId: 'agachamento-goblet', treino: 'B', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
  { exercicioId: 'stiff-halteres', treino: 'B', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
]
