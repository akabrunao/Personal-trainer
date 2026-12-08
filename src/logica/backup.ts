import { exercicios } from '../data/exercicios'
import type { Articulacao } from '../data/tipos'
import type { Bau } from './jogo'
import type { Desbloqueado } from './liberacao'
import type { Medida } from './medidas'
import type { Sessao } from './sessao'

export interface VideoEscolhido {
  exercicioId: string
  youtubeId: string
}

export interface Backup {
  app: 'personal-trainer'
  versao: 1
  exportadoEm: number
  sessoes: Sessao[]
  videos: VideoEscolhido[]
  desbloqueios: Desbloqueado[]
  baus: Bau[]
  medidas: Medida[]
  restricoes: Articulacao[]
}

export const articulacoes: Record<Articulacao, string> = {
  ombro: 'Ombro',
  cotovelo: 'Cotovelo',
  punho: 'Punho',
  lombar: 'Lombar',
  quadril: 'Quadril',
  joelho: 'Joelho',
  tornozelo: 'Tornozelo',
}

type Objeto = Record<string, unknown>
const objeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v)
const numero = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const opcional = (v: unknown) => v === undefined || numero(v)
const conhecido = (v: unknown) => exercicios.some((e) => e.id === v)
const lista = (v: unknown, valido: (item: Objeto) => boolean) => Array.isArray(v) && v.every((i) => objeto(i) && valido(i))

function sessaoValida(s: Objeto) {
  const itens = s.itens
  if (!lista(itens, (i) => conhecido(i.exercicioId) && [i.series, i.repsMin, i.repsMax, i.descansoSeg].every(numero))) return false
  const naFicha = new Set((itens as Objeto[]).map((i) => i.exercicioId))
  return (
    numero(s.id) &&
    (s.treinoId === 'A' || s.treinoId === 'B') &&
    numero(s.inicio) &&
    opcional(s.fim) &&
    (s.descanso === undefined || (objeto(s.descanso) && numero(s.descanso.ate))) &&
    Array.isArray(s.ordem) &&
    s.ordem.every((id) => naFicha.has(id)) &&
    lista(s.series, (x) => naFicha.has(x.exercicioId) && [x.carga, x.reps, x.em].every(numero))
  )
}

/** Confere tudo antes de aceitar: um arquivo ruim não pode apagar os dados nem quebrar o app. */
export function lerBackup(texto: string): Backup | null {
  let b: unknown
  try {
    b = JSON.parse(texto)
  } catch {
    return null
  }
  if (!objeto(b) || b.app !== 'personal-trainer' || b.versao !== 1 || !numero(b.exportadoEm)) return null
  const valido =
    lista(b.sessoes, sessaoValida) &&
    lista(b.videos, (v) => conhecido(v.exercicioId) && typeof v.youtubeId === 'string' && /^[\w-]{11}$/.test(v.youtubeId)) &&
    lista(b.desbloqueios, (d) => conhecido(d.exercicioId) && numero(d.em) && typeof d.visto === 'boolean') &&
    lista(b.baus, (x) => numero(x.sessaoId) && ['frase', 'dobro', 'escudo', 'medalha', 'lendario'].includes(x.tipo as string)) &&
    lista(b.medidas, (m) => [m.dia, m.data, m.peso].every(numero) && opcional(m.gordura)) &&
    Array.isArray(b.restricoes) &&
    b.restricoes.every((r) => typeof r === 'string' && r in articulacoes)
  return valido ? (b as unknown as Backup) : null
}
