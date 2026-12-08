export type GrupoMuscular =
  | 'peito'
  | 'costas'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'posterior'
  | 'gluteos'
  | 'adutores'
  | 'panturrilha'
  | 'abdomen'

/** Usado para filtrar exercícios incompatíveis com dores ou limitações. */
export type Articulacao = 'ombro' | 'cotovelo' | 'punho' | 'lombar' | 'quadril' | 'joelho' | 'tornozelo'

export type IdTreino = 'A' | 'B'

export interface Exercicio {
  id: string
  nome: string
  grupo: GrupoMuscular
  articulacoes: Articulacao[]
  /** Quanto sugerir a mais na carga ao completar o topo da faixa. */
  incrementoKg: number
}

export interface Prescricao {
  exercicioId: string
  series: number
  repsMin: number
  repsMax: number
  descansoSeg: number
}

export interface Treino {
  id: IdTreino
  nome: string
  itens: Prescricao[]
}

export interface Desbloqueio extends Prescricao {
  treino: IdTreino
}
