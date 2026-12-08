import { describe, expect, it } from 'vitest'
import { treinos } from '../data/ficha'
import { lerBackup, type Backup } from './backup'
import { montarFicha } from './ficha'
import { estadoDaLiberacao } from './liberacao'
import { novaSessao, registrar } from './sessao'

const bom: Backup = {
  app: 'personal-trainer',
  versao: 1,
  exportadoEm: 1,
  sessoes: [{ ...registrar(novaSessao(treinos.A, 0), 20, 10, 1), id: 1 }],
  videos: [{ exercicioId: 'remada', youtubeId: 'QyvIEdEHzHc' }],
  desbloqueios: [{ exercicioId: 'triceps-polia', em: 1, visto: true }],
  baus: [{ sessaoId: 1, tipo: 'dobro' }],
  medidas: [{ dia: 1, data: 1, peso: 70 }],
  restricoes: ['joelho'],
}
const com = (mudanca: object) => lerBackup(JSON.stringify({ ...bom, ...mudanca }))

describe('backup', () => {
  it('aceita o que o app exporta', () => {
    expect(com({})).toEqual(JSON.parse(JSON.stringify(bom)))
  })

  it.each([
    ['outro app', { app: 'outro' }],
    ['tabela faltando', { medidas: undefined }],
    ['exercício desconhecido', { desbloqueios: [{ exercicioId: 'x', em: 1, visto: true }] }],
    ['vídeo com endereço no lugar do ID', { videos: [{ exercicioId: 'remada', youtubeId: 'javascript:1' }] }],
    ['série de exercício fora do treino', { sessoes: [{ ...bom.sessoes[0], series: [{ exercicioId: 'stiff-halteres', carga: 1, reps: 1, em: 1 }] }] }],
    ['restrição inventada', { restricoes: ['asa'] }],
  ])('recusa %s', (_, mudanca) => expect(com(mudanca)).toBeNull())

  it('recusa arquivo que não é JSON', () => expect(lerBackup('oi')).toBeNull())
})

describe('dores e limitações', () => {
  it('tira da ficha tudo que usa a articulação', () => {
    const { ficha } = montarFicha([], ['joelho'])
    expect(ficha.B.itens.map((i) => i.exercicioId)).toEqual(['cadeira-abdutora', 'cadeira-adutora', 'supino-maquina'])
    expect(ficha.A.itens.map((i) => i.exercicioId)).not.toContain('mesa-flexora')
  })

  it('pula o desbloqueio incompatível', () => {
    expect(estadoDaLiberacao([], [], 0, ['cotovelo', 'punho']).proximo).toBe('peck-deck')
  })
})
