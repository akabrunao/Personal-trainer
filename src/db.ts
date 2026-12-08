import Dexie, { type EntityTable } from 'dexie'
import type { Sessao } from './logica/sessao'

export interface VideoEscolhido {
  exercicioId: string
  youtubeId: string
}

export const db = new Dexie('personal-trainer') as Dexie & {
  sessoes: EntityTable<Sessao, 'id'>
  videos: EntityTable<VideoEscolhido, 'exercicioId'>
}

db.version(1).stores({ sessoes: '++id, inicio' })
db.version(2).stores({ videos: 'exercicioId' })

/** Lê e grava na mesma transação, para toques rápidos não sobrescreverem uma série. */
export const alterarSessao = (id: number, mudar: (s: Sessao) => Sessao) =>
  db.transaction('rw', db.sessoes, async () => {
    const s = await db.sessoes.get(id)
    if (!s) return
    const nova = mudar(s)
    await db.sessoes.put(nova)
    return nova
  })

/** Encerra o treino; sem nenhuma série registrada, apenas descarta. */
export const encerrarSessao = (s: Sessao) =>
  s.series.length
    ? alterarSessao(s.id!, (x) => ({ ...x, fim: Date.now(), descanso: undefined }))
    : db.sessoes.delete(s.id!)
