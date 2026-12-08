import { MAX_ESCUDOS, META_SEMANAL, XP, custoDoNivel, frases, medalhasRaras, titulos } from '../data/jogo'
import { contaComoTreino, dia } from './liberacao'
import type { Sessao } from './sessao'

export interface Bau {
  sessaoId: number
  tipo: 'frase' | 'dobro' | 'escudo' | 'medalha' | 'lendario'
  medalha?: string
  frase?: string
}

export interface Recorde {
  exercicioId: string
  carga: number
}

/** Semanas começam na segunda (o dia 0, 1/1/1970, foi uma quinta). */
export const semana = (ms: number) => Math.floor((dia(ms) + 3) / 7)

const porData = (sessoes: Sessao[]) => [...sessoes].filter((s) => s.fim).sort((a, b) => a.inicio - b.inicio)

/** Só vale série que chegou ao mínimo de repetições: uma repetição no impulso não é recorde. */
const cargasValidas = (s: Sessao) => {
  const maiores = new Map<string, number>()
  for (const x of s.series) {
    const min = s.itens.find((i) => i.exercicioId === x.exercicioId)?.repsMin ?? 1
    if (x.reps >= min && x.carga > (maiores.get(x.exercicioId) ?? 0)) maiores.set(x.exercicioId, x.carga)
  }
  return maiores
}

/** Maior carga já feita em cada exercício. */
export function melhores(sessoes: Sessao[]) {
  const m = new Map<string, number>()
  for (const s of sessoes) for (const [id, carga] of cargasValidas(s)) m.set(id, Math.max(carga, m.get(id) ?? 0))
  return m
}

/** A primeira vez num exercício não conta como recorde. */
export function recordesDe(s: Sessao, anteriores: Sessao[]): Recorde[] {
  const antes = melhores(anteriores)
  return [...cargasValidas(s)]
    .filter(([id, carga]) => antes.has(id) && carga > antes.get(id)!)
    .map(([exercicioId, carga]) => ({ exercicioId, carga }))
}

/**
 * Para não premiar excesso, pontua só o maior treino de cada dia,
 * e nada depois de cumprida a meta da semana.
 */
function sessoesQuePontuam(sessoes: Sessao[]) {
  const doDia = new Map<number, Sessao>()
  for (const s of sessoes) {
    const atual = doDia.get(dia(s.inicio))
    if (!atual || s.series.length > atual.series.length) doDia.set(dia(s.inicio), s)
  }
  const feitos = new Map<number, number>()
  return porData([...doDia.values()]).filter((s) => {
    const n = feitos.get(semana(s.inicio)) ?? 0
    if (n >= META_SEMANAL) return false
    if (contaComoTreino(s)) feitos.set(semana(s.inicio), n + 1)
    return true
  })
}

const completo = (s: Sessao) => s.series.length >= s.itens.reduce((n, i) => n + i.series, 0)

function missoesDaSemana(daSemana: Sessao[], anteriores: Sessao[]) {
  const subiram = new Set<string>()
  const ultimaCarga = new Map<string, number>()
  for (const s of anteriores) for (const [id, c] of cargasValidas(s)) ultimaCarga.set(id, c)
  // Compara com a vez anterior, mesmo que tenha sido nesta semana.
  for (const s of daSemana)
    for (const [id, c] of cargasValidas(s)) {
      if (ultimaCarga.has(id) && c > ultimaCarga.get(id)!) subiram.add(id)
      ultimaCarga.set(id, c)
    }

  const dias = (lista: Sessao[]) => new Set(lista.map((s) => dia(s.inicio))).size
  return [
    { nome: 'Faça 3 treinos', meta: 3, feito: dias(daSemana.filter(contaComoTreino)), xp: 50 },
    { nome: 'Aumente a carga em 2 exercícios', meta: 2, feito: subiram.size, xp: 40 },
    { nome: 'Complete 2 treinos inteiros', meta: 2, feito: dias(daSemana.filter(completo)), xp: 30 },
  ].map((m) => ({ ...m, feito: Math.min(m.feito, m.meta) }))
}

export function calcular(todas: Sessao[], baus: Bau[], agora: number) {
  const sessoes = porData(todas)
  const pontuam = sessoesQuePontuam(sessoes)
  const recordes = new Map(sessoes.map((s, i) => [s.id!, recordesDe(s, sessoes.slice(0, i))]))
  const treinos = sessoes.filter(contaComoTreino)

  let xp = 0
  const medalhas = new Set<string>()
  const escudosPorSemana = new Map<number, number>()
  for (const s of pontuam) {
    const daSessao =
      s.series.length * XP.serie + (completo(s) ? XP.treinoCompleto : 0) + recordes.get(s.id!)!.length * XP.recorde
    xp += daSessao
    const bau = contaComoTreino(s) ? baus.find((b) => b.sessaoId === s.id) : undefined
    if (!bau) continue
    if (bau.tipo === 'frase') xp += XP.frase
    if (bau.tipo === 'dobro' || bau.tipo === 'lendario') xp += daSessao
    if (bau.medalha) medalhas.add(bau.medalha)
    if (bau.tipo === 'escudo' || bau.tipo === 'lendario')
      escudosPorSemana.set(semana(s.inicio), (escudosPorSemana.get(semana(s.inicio)) ?? 0) + 1)
  }

  const semanaAtual = semana(agora)
  const primeira = sessoes.length ? semana(sessoes[0].inicio) : semanaAtual
  let sequencia = 0
  let melhorSequencia = 0
  let escudos = 0
  let treinosNaSemana = 0
  let missoes = missoesDaSemana([], sessoes)
  for (let n = primeira; n <= semanaAtual; n++) {
    const daSemana = sessoes.filter((s) => semana(s.inicio) === n)
    const dias = new Set(daSemana.filter(contaComoTreino).map((s) => dia(s.inicio))).size
    const m = missoesDaSemana(daSemana, sessoes.filter((s) => semana(s.inicio) < n))
    xp += m.reduce((t, x) => t + (x.feito >= x.meta ? x.xp : 0), 0)
    escudos = Math.min(MAX_ESCUDOS, escudos + (escudosPorSemana.get(n) ?? 0))

    if (dias >= META_SEMANAL) sequencia += 1
    // A semana em curso ainda pode ser cumprida, então não quebra nada.
    else if (n < semanaAtual && sequencia > 0) {
      if (escudos > 0) escudos -= 1
      else sequencia = 0
    }
    melhorSequencia = Math.max(melhorSequencia, sequencia)
    if (n === semanaAtual) {
      treinosNaSemana = dias
      missoes = m
    }
  }

  let nivel = 1
  let resto = xp
  while (resto >= custoDoNivel(nivel)) resto -= custoDoNivel(nivel++)

  const totalRecordes = [...recordes.values()].reduce((n, r) => n + r.length, 0)
  const conquistas = [
    { nome: '1º treino', cor: 'vermelho', ganha: treinos.length >= 1 },
    { nome: '1ª semana', cor: 'azul', ganha: melhorSequencia >= 1 },
    { nome: '1º recorde', cor: 'verde', ganha: totalRecordes >= 1 },
    { nome: '10 treinos', cor: 'vermelho', ganha: treinos.length >= 10 },
    { nome: '4 semanas seguidas', cor: 'azul', ganha: melhorSequencia >= 4 },
    { nome: '10 recordes', cor: 'verde', ganha: totalRecordes >= 10 },
    { nome: '30 treinos', cor: 'amarelo', ganha: treinos.length >= 30 },
    ...medalhasRaras.map((m) => ({ nome: m.nome, cor: 'amarelo', ganha: medalhas.has(m.id) })),
  ]

  return {
    xp,
    nivel,
    titulo: titulos.filter((t) => t.nivel <= nivel).at(-1)!.nome,
    xpNoNivel: resto,
    xpDoNivel: custoDoNivel(nivel),
    treinosNaSemana,
    sequencia,
    escudos,
    missoes,
    conquistas,
    medalhas,
    recordes,
    comBau: new Set(pontuam.filter(contaComoTreino).map((s) => s.id!)),
    pontuam: new Set(pontuam.map((s) => s.id!)),
  }
}

export type Jogo = ReturnType<typeof calcular>

/** Quanto este treino somou, contando recordes, missões e baú. */
export function xpDaSessao(sessoes: Sessao[], baus: Bau[], id: number, agora: number) {
  const sem = sessoes.filter((s) => s.id !== id)
  return calcular(sessoes, baus, agora).xp - calcular(sem, baus.filter((b) => b.sessaoId !== id), agora).xp
}

const escolher = <T,>(lista: T[], sorte: () => number) => lista[Math.floor(sorte() * lista.length)]

/** Recompensa imprevisível: 40% frase, 30% XP em dobro, 15% escudo, 12% medalha, 3% lendário. */
export function sortearBau(sessaoId: number, jogo: Pick<Jogo, 'escudos' | 'medalhas'>, sorte = Math.random): Bau {
  const n = sorte()
  const novas = medalhasRaras.filter((m) => !jogo.medalhas.has(m.id))
  const medalha = () => escolher(novas, sorte)?.id
  if (n < 0.03) return { sessaoId, tipo: 'lendario', medalha: medalha() }
  if (n < 0.15) return novas.length ? { sessaoId, tipo: 'medalha', medalha: medalha() } : { sessaoId, tipo: 'dobro' }
  if (n < 0.3) return { sessaoId, tipo: jogo.escudos < MAX_ESCUDOS ? 'escudo' : 'dobro' }
  if (n < 0.6) return { sessaoId, tipo: 'dobro' }
  return { sessaoId, tipo: 'frase', frase: escolher(frases, sorte) }
}
