import { describe, expect, it } from 'vitest'
import { treinos } from '../data/ficha'
import { frequencia, historicoDeCarga, recordesPessoais, volumeSemanal } from './estatisticas'
import { novaSessao, type Sessao } from './sessao'

/** Janeiro de 2027: dia 4 é segunda-feira. */
const data = (d: number) => new Date(2027, 0, d, 18).getTime()
const sessao = (d: number, series: [number, number][]): Sessao => ({
  ...novaSessao(treinos.B, data(d)),
  id: d,
  fim: data(d) + 1,
  series: series.map(([carga, reps]) => ({ exercicioId: 'leg-press', carga, reps, em: data(d) })),
})
const meta = (d: number) => sessao(d, Array.from({ length: 8 }, () => [10, 10]))

const historico = [sessao(11, [[90, 8], [100, 2]]), sessao(4, [[80, 10], [80, 12]])]

describe('estatísticas', () => {
  it('carga: a série mais pesada de cada treino, em ordem de data', () => {
    expect(historicoDeCarga(historico, 'leg-press').map((p) => [p.carga, p.reps])).toEqual([[80, 12], [100, 2]])
    expect(historicoDeCarga(historico, 'remada')).toEqual([])
  })

  it('recorde ignora a série abaixo do mínimo de repetições', () => {
    expect(recordesPessoais(historico)).toEqual([{ exercicioId: 'leg-press', carga: 90, data: data(11) }])
  })

  it('volume por semana, incluindo as vazias', () => {
    expect(volumeSemanal(historico, data(20), 3).map((v) => v.kg)).toEqual([80 * 22, 90 * 8 + 100 * 2, 0])
  })

  it('calendário começa numa segunda e marca só treinos que contam', () => {
    const dias = frequencia([meta(5), sessao(6, [[10, 10]])], data(13), 2)
    expect(dias).toHaveLength(14)
    expect(new Date(dias[0].data).getDay()).toBe(1)
    expect(dias.flatMap((d, i) => (d.treinou ? [i] : []))).toEqual([1])
    expect(dias.filter((d) => d.futuro)).toHaveLength(4)
  })
})
