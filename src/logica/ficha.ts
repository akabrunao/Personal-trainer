import { filaDesbloqueio } from '../data/desbloqueio'
import { exercicios } from '../data/exercicios'
import { DURACAO_ALVO_MIN, treinos as fichaInicial } from '../data/ficha'
import type { Articulacao, IdTreino, Prescricao, Treino } from '../data/tipos'

export type Ficha = Record<IdTreino, Treino>

export interface Mudanca {
  tipo: 'entrou' | 'saiu' | 'menos-series'
  treino: IdTreino
  exercicioId: string
  series: number
}

const AQUECIMENTO_SEG = 300
const EXECUCAO_SEG = 40
const TROCA_DE_APARELHO_SEG = 60

export const duracaoSeg = (itens: Prescricao[]) =>
  itens.reduce((t, i) => t + i.series * (EXECUCAO_SEG + i.descansoSeg) + TROCA_DE_APARELHO_SEG, AQUECIMENTO_SEG)

const info = (id: string) => exercicios.find((e) => e.id === id)!

export const compativel = (exercicioId: string, restricoes: Articulacao[]) =>
  !info(exercicioId).articulacoes.some((a) => restricoes.includes(a))

/** O grupo continua treinado na semana mesmo sem este item? */
function podeSair(ficha: Ficha, treino: IdTreino, exercicioId: string) {
  const { grupo } = info(exercicioId)
  return Object.values(ficha).some((t) =>
    t.itens.some((i) => {
      if (t.id === treino && i.exercicioId === exercicioId) return false
      const e = info(i.exercicioId)
      return e.grupo === grupo || e.tambem?.includes(grupo)
    }),
  )
}

/**
 * Inclui um exercício e, se o treino passar do tempo, abre espaço nesta ordem:
 * 1. tira um complementar que já é feito no outro treino;
 * 2. reduz de 3 para 2 séries, começando pelos de menor prioridade;
 * 3. tira o de menor prioridade cujo músculo continua treinado na semana.
 * O exercício novo e o desbloqueado antes dele (`protegidos`) ficam intactos.
 */
export function incluir(ficha: Ficha, treino: IdTreino, novo: Prescricao, protegidos: string[] = []) {
  const copia: Ficha = structuredClone(ficha)
  const itens = copia[treino].itens
  const item = { ...novo }
  // Composto novo vai para o começo, para ser aprendido com o corpo descansado.
  if (info(item.exercicioId).prioridade === 3) itens.unshift(item)
  else itens.push(item)

  const mudancas: Mudanca[] = [{ tipo: 'entrou', treino, exercicioId: item.exercicioId, series: item.series }]
  const intocaveis = new Set([item.exercicioId, ...protegidos])
  const outro = treino === 'A' ? 'B' : 'A'

  const candidatos = () =>
    itens
      .filter((i) => !intocaveis.has(i.exercicioId))
      // Menor prioridade primeiro; no empate, o que está mais para o fim.
      .reverse()
      .sort((a, b) => info(a.exercicioId).prioridade - info(b.exercicioId).prioridade)

  const tirar = (i: Prescricao) => {
    itens.splice(itens.indexOf(i), 1)
    mudancas.push({ tipo: 'saiu', treino, exercicioId: i.exercicioId, series: 0 })
  }

  while (duracaoSeg(itens) > DURACAO_ALVO_MIN * 60) {
    const repetido = candidatos().find(
      (i) => info(i.exercicioId).prioridade < 3 && copia[outro].itens.some((o) => o.exercicioId === i.exercicioId),
    )
    if (repetido) {
      tirar(repetido)
      continue
    }
    const longo = candidatos().find((i) => i.series > 2)
    if (longo) {
      longo.series -= 1
      mudancas.push({ tipo: 'menos-series', treino, exercicioId: longo.exercicioId, series: longo.series })
      continue
    }
    const dispensavel = candidatos().find((i) => podeSair(copia, treino, i.exercicioId))
    if (!dispensavel) break
    tirar(dispensavel)
  }

  return { ficha: copia, mudancas }
}

/**
 * A ficha não é salva: é recalculada a partir da inicial e dos desbloqueios,
 * na ordem em que aconteceram.
 */
export function montarFicha(desbloqueados: string[], restricoes: Articulacao[] = []) {
  let ficha: Ficha = fichaInicial
  const historico: Mudanca[][] = []
  desbloqueados.forEach((id, n) => {
    const novo = filaDesbloqueio.find((d) => d.exercicioId === id)
    if (!novo) return
    const { treino, ...prescricao } = novo
    const resultado = incluir(ficha, treino, prescricao, desbloqueados.slice(Math.max(0, n - 1), n))
    ficha = resultado.ficha
    historico.push(resultado.mudancas)
  })
  // Aplicado no fim: desmarcar a dor devolve a ficha como era.
  const filtrar = (t: Treino) => ({ ...t, itens: t.itens.filter((i) => compativel(i.exercicioId, restricoes)) })
  return { ficha: { A: filtrar(ficha.A), B: filtrar(ficha.B) }, historico }
}
