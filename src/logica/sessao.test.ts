import { describe, expect, it } from 'vitest'
import { exercicios } from '../data/exercicios'
import { filaDesbloqueio } from '../data/desbloqueio'
import { treinos } from '../data/ficha'
import { atual, desfazer, novaSessao, pendentes, proximoTreino, registrar, trocar, valoresIniciais, type Sessao } from './sessao'

const repetir = (s: Sessao, n: number) => Array.from({ length: n }).reduce<Sessao>((x) => registrar(x, 20, 10, 1000), s)

describe('dados', () => {
  it('todo exercício citado existe', () => {
    const ids = new Set(exercicios.map((e) => e.id))
    const citados = [...treinos.A.itens, ...treinos.B.itens, ...filaDesbloqueio].map((i) => i.exercicioId)
    expect(citados.filter((id) => !ids.has(id))).toEqual([])
  })
})

describe('sessão', () => {
  const inicio = novaSessao(treinos.B, 0)

  it('troca a ordem e deixa o adiado como próximo', () => {
    const s = trocar(inicio, 'supino-maquina')
    expect(pendentes(s).slice(0, 3)).toEqual(['supino-maquina', 'leg-press', 'cadeira-extensora'])
    expect(s.ordem).toHaveLength(inicio.ordem.length)
  })

  it('mantém as séries já feitas ao trocar no meio do exercício', () => {
    let s = trocar(repetir(inicio, 1), 'mesa-flexora')
    s = repetir(s, 3)
    expect(atual(s)).toBe('leg-press')
    expect(s.series.filter((x) => x.exercicioId === 'leg-press')).toHaveLength(1)
  })

  it('não deixa escolher exercício já concluído', () => {
    const s = repetir(inicio, 3)
    expect(trocar(s, 'leg-press')).toBe(s)
  })

  it('liga o descanso após a série e encerra na última', () => {
    expect(repetir(inicio, 1).descanso).toEqual({ ate: 91000 })
    const total = treinos.B.itens.reduce((n, i) => n + i.series, 0)
    const s = repetir(inicio, total)
    expect(s.fim).toBe(1000)
    expect(s.descanso).toBeUndefined()
    expect(desfazer(s).series).toHaveLength(total - 1)
  })

  it('segue o ciclo A, B, A', () => {
    expect([0, 1, 2, 3, 4].map(proximoTreino)).toEqual(['A', 'B', 'A', 'A', 'B'])
  })

  it('começa com a carga da última vez', () => {
    const antiga = { ...repetir(novaSessao(treinos.B, 0), 1), id: 1 }
    expect(valoresIniciais([antiga], { ...novaSessao(treinos.B, 5), id: 2 }, 'leg-press')).toMatchObject({ carga: 20, reps: 10 })
    expect(valoresIniciais([], inicio, 'leg-press')).toMatchObject({ carga: 0, reps: 8 })
  })
})
