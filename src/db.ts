import Dexie, { type EntityTable } from 'dexie'
import { treinos } from './data/ficha'
import { calcular, sortearBau, type Bau } from './logica/jogo'
import { estadoDaLiberacao, type Desbloqueado } from './logica/liberacao'
import type { Medida } from './logica/medidas'
import type { Sessao } from './logica/sessao'

export interface VideoEscolhido {
  exercicioId: string
  youtubeId: string
}

export const db = new Dexie('personal-trainer') as Dexie & {
  sessoes: EntityTable<Sessao, 'id'>
  videos: EntityTable<VideoEscolhido, 'exercicioId'>
  desbloqueios: EntityTable<Desbloqueado, 'exercicioId'>
  baus: EntityTable<Bau, 'sessaoId'>
  medidas: EntityTable<Medida, 'dia'>
}

db.version(1).stores({ sessoes: '++id, inicio' })
db.version(2).stores({ videos: 'exercicioId' })
db.version(3)
  .stores({ desbloqueios: 'exercicioId, em' })
  // Treinos registrados antes desta versão eram sempre da ficha inicial.
  .upgrade((tx) =>
    tx
      .table<Sessao>('sessoes')
      .toCollection()
      .modify((s) => {
        s.itens ??= treinos[s.treinoId].itens
      }),
  )

db.version(4).stores({ baus: 'sessaoId' })
db.version(5).stores({ medidas: 'dia' })

/** Um baú por treino: abrir de novo não sorteia outra recompensa. */
export const abrirBau = (sessaoId: number) =>
  db.transaction('rw', db.sessoes, db.baus, async () => {
    if (await db.baus.get(sessaoId)) return
    const jogo = calcular(await db.sessoes.toArray(), await db.baus.toArray(), Date.now())
    if (jogo.comBau.has(sessaoId)) await db.baus.add(sortearBau(sessaoId, jogo))
  })

/** Confere e libera na mesma transação, para nunca liberar dois de uma vez. */
export const liberarSeForHora = () =>
  db.transaction('rw', db.sessoes, db.desbloqueios, async () => {
    const sessoes = await db.sessoes.toArray()
    if (sessoes.some((s) => !s.fim)) return
    const agora = Date.now()
    const estado = estadoDaLiberacao(sessoes, await db.desbloqueios.toArray(), agora)
    if (estado.liberar) await db.desbloqueios.add({ exercicioId: estado.proximo!, em: agora, visto: false })
  })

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
