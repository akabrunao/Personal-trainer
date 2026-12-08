import { describe, expect, it } from 'vitest'
import { treinos } from '../data/ficha'
import { calcular, sortearBau, xpDaSessao, type Bau } from './jogo'
import { novaSessao, type Sessao } from './sessao'

/** Janeiro de 2027: dia 4 é segunda-feira. */
const data = (d: number, hora = 18) => new Date(2027, 0, d, hora).getTime()
let proximoId = 1
const treino = (d: number, carga = 20, series?: number, hora?: number): Sessao => {
  const s = novaSessao(treinos.A, data(d, hora))
  const todas = s.itens.flatMap((i) => Array.from({ length: i.series }, () => ({ exercicioId: i.exercicioId, carga, reps: i.repsMin, em: s.inicio })))
  return { ...s, id: proximoId++, series: todas.slice(0, series), fim: s.inicio + 1 }
}
/** 14 séries (70) + treino completo (40). */
const BASE = 110

describe('XP', () => {
  it('soma séries e treino completo', () => {
    expect(calcular([treino(4)], [], data(4)).xp).toBe(BASE)
  })

  it('não premia o segundo treino do dia nem o quarto da semana', () => {
    const tres = [treino(4), treino(5), treino(6)]
    const xp = calcular(tres, [], data(9)).xp
    expect(calcular([...tres, treino(6, 20, undefined, 20), treino(8)], [], data(9)).xp).toBe(xp)
  })

  it('premia recorde, mas não a primeira vez nem série abaixo do mínimo', () => {
    const a = treino(4)
    const b = treino(11, 25)
    const jogo = calcular([a, b], [], data(11))
    expect(jogo.recordes.get(a.id!)).toEqual([])
    expect(jogo.recordes.get(b.id!)).toHaveLength(5)
    const ego = treino(18, 99)
    ego.series = ego.series.map((x) => ({ ...x, reps: 1 }))
    expect(calcular([a, b, ego], [], data(18)).recordes.get(ego.id!)).toEqual([])
  })

  it('missão de 3 treinos entra no XP do terceiro', () => {
    const tres = [treino(4), treino(6), treino(8)]
    // base + "3 treinos" (a de treinos inteiros já tinha saído no segundo)
    expect(xpDaSessao(tres, [], tres[2].id!, data(8))).toBe(BASE + 50)
  })

  it('missão de carga conta aumento dentro da mesma semana', () => {
    const missao = calcular([treino(4, 20), treino(6, 22)], [], data(6)).missoes[1]
    expect(missao).toMatchObject({ feito: 2, meta: 2 })
  })

  it('baú em dobro repete o XP do treino', () => {
    const s = treino(4)
    expect(calcular([s], [{ sessaoId: s.id!, tipo: 'dobro' }], data(4)).xp).toBe(BASE * 2)
  })

  it('sobe de nível', () => {
    expect(calcular([treino(4), treino(6)], [], data(6))).toMatchObject({ nivel: 2, titulo: 'Novato' })
  })
})

describe('sequência semanal', () => {
  const semana1 = () => [treino(4), treino(6), treino(8)]

  it('conta semanas com a meta e não pune a semana em curso', () => {
    expect(calcular(semana1(), [], data(12)).sequencia).toBe(1)
  })

  it('zera após uma semana incompleta', () => {
    expect(calcular([...semana1(), treino(11)], [], data(19)).sequencia).toBe(0)
  })

  it('escudo protege a semana incompleta e é gasto', () => {
    const s = semana1()
    const baus: Bau[] = [{ sessaoId: s[2].id!, tipo: 'escudo' }]
    expect(calcular(s, baus, data(12))).toMatchObject({ sequencia: 1, escudos: 1 })
    expect(calcular(s, baus, data(19))).toMatchObject({ sequencia: 1, escudos: 0 })
    expect(calcular(s, baus, data(26)).sequencia).toBe(0)
  })
})

describe('baú', () => {
  const vazio = { escudos: 0, medalhas: new Set<string>() }
  const com = (n: number, jogo = vazio) => sortearBau(1, jogo, () => n).tipo

  it('segue as faixas de sorteio', () => {
    expect([0.01, 0.1, 0.2, 0.5, 0.9].map((n) => com(n))).toEqual(['lendario', 'medalha', 'escudo', 'dobro', 'frase'])
  })

  it('troca por XP em dobro quando não há o que ganhar', () => {
    const cheio = { escudos: 2, medalhas: new Set(['anilha-de-ouro', 'halter-de-prata', 'toalha-lendaria', 'garrafa-sagrada', 'magnesio-mistico']) }
    expect([com(0.1, cheio), com(0.2, cheio)]).toEqual(['dobro', 'dobro'])
  })
})
