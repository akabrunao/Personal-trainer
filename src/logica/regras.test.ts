import { describe, expect, it } from 'vitest'
import { filaDesbloqueio } from '../data/desbloqueio'
import { exercicios } from '../data/exercicios'
import { DURACAO_ALVO_MIN, treinos } from '../data/ficha'
import { duracaoSeg, montarFicha } from './ficha'
import { estadoDaLiberacao } from './liberacao'
import { sugerir } from './progressao'
import { novaSessao, type Sessao } from './sessao'

const fila = filaDesbloqueio.map((d) => d.exercicioId)
const passos = Array.from({ length: fila.length + 1 }, (_, n) => n)
const info = (id: string) => exercicios.find((e) => e.id === id)!

describe('balanceamento da ficha', () => {
  it.each(passos)('com %i desbloqueios, cada treino cabe no tempo e sem repetidos', (n) => {
    const { ficha } = montarFicha(fila.slice(0, n))
    for (const t of Object.values(ficha)) {
      expect(duracaoSeg(t.itens)).toBeLessThanOrEqual(DURACAO_ALVO_MIN * 60)
      expect(new Set(t.itens.map((i) => i.exercicioId)).size).toBe(t.itens.length)
      expect(t.itens.every((i) => i.series >= 2)).toBe(true)
    }
  })

  it.each(passos.slice(1))('o %iº exercício desbloqueado entra e o anterior continua', (n) => {
    const { ficha } = montarFicha(fila.slice(0, n))
    const ids = Object.values(ficha).flatMap((t) => t.itens.map((i) => i.exercicioId))
    for (const id of fila.slice(Math.max(0, n - 2), n)) expect(ids).toContain(id)
  })

  it.each(passos)('com %i desbloqueios, nenhum músculo da ficha inicial some da semana', (n) => {
    const { ficha } = montarFicha(fila.slice(0, n))
    const cobertos = new Set(
      Object.values(ficha).flatMap((t) => t.itens.flatMap((i) => [info(i.exercicioId).grupo, ...(info(i.exercicioId).tambem ?? [])])),
    )
    for (const i of [...treinos.A.itens, ...treinos.B.itens]) expect(cobertos).toContain(info(i.exercicioId).grupo)
  })

  it('não altera a ficha inicial', () => {
    const antes = JSON.stringify(treinos)
    montarFicha(fila)
    expect(JSON.stringify(treinos)).toBe(antes)
  })
})

/** Um treino B só com leg press (3 × 8–12). */
const legPress = (inicio: number, carga: number, reps: number[]): Sessao => ({
  ...novaSessao(treinos.B, inicio),
  series: reps.map((r) => ({ exercicioId: 'leg-press', carga, reps: r, em: inicio })),
  fim: inicio + 1,
})
const sugestao = (...s: Sessao[]) => sugerir(s, 'leg-press', 2.5, 8)

describe('dupla progressão', () => {
  it('sobe a carga ao fazer o topo em todas as séries', () => {
    expect(sugestao(legPress(1, 80, [12, 12, 12]))).toMatchObject({ carga: 82.5, reps: 8 })
  })
  it('mantém se faltou o topo ou faltou série', () => {
    expect(sugestao(legPress(1, 80, [12, 12, 11])).carga).toBe(80)
    expect(sugestao(legPress(1, 80, [12, 12])).carga).toBe(80)
  })
  it('só reduz depois de duas falhas seguidas', () => {
    expect(sugestao(legPress(1, 80, [7, 7, 6])).carga).toBe(80)
    expect(sugestao(legPress(1, 80, [7, 7, 6]), legPress(2, 80, [8, 7, 7])).carga).toBe(77.5)
    expect(sugestao(legPress(1, 80, [7, 7, 6]), legPress(2, 80, [9, 9, 9])).carga).toBe(80)
  })
})

const data = (d: number, hora = 18) => new Date(2027, 0, d, hora).getTime()
const completo = (d: number): Sessao => {
  const s = novaSessao(treinos.A, data(d))
  const series = s.itens.flatMap((i) => Array.from({ length: i.series }, () => ({ exercicioId: i.exercicioId, carga: 1, reps: 10, em: s.inicio })))
  return { ...s, series, fim: s.inicio + 1 }
}

describe('liberação a cada 2 semanas', () => {
  const quatro = [1, 4, 8, 11].map(completo)

  it('libera no 14º dia com 4 treinos, mesmo mais cedo no dia', () => {
    expect(estadoDaLiberacao(quatro, [], data(14)).liberar).toBe(false)
    expect(estadoDaLiberacao(quatro, [], data(15, 7))).toMatchObject({ liberar: true, proximo: fila[0] })
  })
  it('não perde a meta cumprida por abrir o app dias depois', () => {
    expect(estadoDaLiberacao(quatro, [], data(25)).liberar).toBe(true)
  })
  it('se faltou treino no período, vale a meta nas 2 semanas mais recentes', () => {
    const atrasado = [1, 4, 18, 21, 25].map(completo)
    expect(estadoDaLiberacao(atrasado, [], data(25)).liberar).toBe(false)
    expect(estadoDaLiberacao([...atrasado, completo(28)], [], data(28)).liberar).toBe(true)
  })
  it('não libera com 3 treinos nem com treinos quase vazios', () => {
    expect(estadoDaLiberacao(quatro.slice(1), [], data(20)).liberar).toBe(false)
    const vazios = quatro.map((s) => ({ ...s, series: s.series.slice(0, 1) }))
    expect(estadoDaLiberacao(vazios, [], data(15)).liberar).toBe(false)
  })
  it('recomeça a contagem depois de liberar', () => {
    const depois = estadoDaLiberacao(quatro, [{ exercicioId: fila[0], em: data(15), visto: true }], data(16))
    expect(depois).toMatchObject({ liberar: false, diasRestantes: 13, treinosFeitos: 0, proximo: fila[1] })
  })
})
