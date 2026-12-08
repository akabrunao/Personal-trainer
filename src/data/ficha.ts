import type { IdTreino, Treino } from './tipos'

export const DURACAO_ALVO_MIN = 45

/** Sequência semanal: o A se repete para dar ênfase aos superiores. */
export const sequenciaSemanal: IdTreino[] = ['A', 'B', 'A']

export const treinos: Record<IdTreino, Treino> = {
  A: {
    id: 'A',
    nome: 'Treino A · Superiores',
    itens: [
      { exercicioId: 'supino-maquina', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
      { exercicioId: 'puxada-alta', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
      { exercicioId: 'remada', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
      { exercicioId: 'elevacao-lateral', series: 3, repsMin: 12, repsMax: 15, descansoSeg: 60 },
      { exercicioId: 'mesa-flexora', series: 2, repsMin: 10, repsMax: 15, descansoSeg: 60 },
    ],
  },
  B: {
    id: 'B',
    nome: 'Treino B · Pernas',
    itens: [
      { exercicioId: 'leg-press', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
      { exercicioId: 'cadeira-extensora', series: 3, repsMin: 10, repsMax: 15, descansoSeg: 60 },
      { exercicioId: 'mesa-flexora', series: 3, repsMin: 10, repsMax: 15, descansoSeg: 60 },
      { exercicioId: 'cadeira-abdutora', series: 2, repsMin: 12, repsMax: 15, descansoSeg: 60 },
      { exercicioId: 'cadeira-adutora', series: 2, repsMin: 12, repsMax: 15, descansoSeg: 60 },
      { exercicioId: 'supino-maquina', series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
    ],
  },
}
