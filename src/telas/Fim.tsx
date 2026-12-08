import { medalhasRaras } from '../data/jogo'
import { abrirBau, alterarSessao } from '../db'
import { calcular, xpDaSessao, type Bau, type Jogo } from '../logica/jogo'
import { desfazer, exercicio, seriesDe, type Sessao } from '../logica/sessao'
import { Botao, BotaoDiscreto, Titulo, kg } from '../ui/componentes'
import { Confete } from '../ui/Confete'
import { Nivel } from '../ui/Nivel'
import { ir } from '../ui/navegacao'

const premio = (b: Bau) => {
  const medalha = medalhasRaras.find((m) => m.id === b.medalha)?.nome
  if (b.tipo === 'frase') return { titulo: b.frase!, detalhe: '+10 XP' }
  if (b.tipo === 'dobro') return { titulo: 'XP em dobro!', detalhe: 'O XP deste treino contou duas vezes.' }
  if (b.tipo === 'escudo') return { titulo: 'Escudo de sequência!', detalhe: 'Vai proteger uma semana incompleta.' }
  if (b.tipo === 'medalha') return { titulo: 'Medalha rara!', detalhe: medalha! }
  return {
    titulo: 'Baú lendário!',
    detalhe: ['XP em dobro, um escudo', medalha && `e a medalha ${medalha}`].filter(Boolean).join(' ') + '.',
  }
}

interface Props {
  sessao: Sessao
  sessoes: Sessao[]
  baus: Bau[]
  jogo: Jogo
}

export function Fim({ sessao, sessoes, baus, jogo }: Props) {
  const minutos = Math.max(1, Math.round((sessao.fim! - sessao.inicio) / 60000))
  const recordes = jogo.recordes.get(sessao.id!) ?? []
  const bau = baus.find((b) => b.sessaoId === sessao.id)
  const temBau = jogo.comBau.has(sessao.id!)
  const ganho = xpDaSessao(sessoes, baus, sessao.id!, Date.now())

  const antes = calcular(
    sessoes.filter((s) => s.id !== sessao.id),
    baus.filter((b) => b.sessaoId !== sessao.id),
    Date.now(),
  )
  const subiu = jogo.nivel > antes.nivel

  async function reabrir() {
    await alterarSessao(sessao.id!, desfazer)
    ir('#treino', true)
  }

  return (
    <>
      {(recordes.length > 0 || subiu || bau?.tipo === 'lendario') && <Confete key={`${jogo.nivel}-${bau?.tipo}`} />}

      <header className="text-center">
        <Titulo>{`Treino ${sessao.treinoId} feito`}</Titulo>
        <p className="text-apagado">
          {minutos} min, {sessao.series.length} séries
        </p>
      </header>

      {recordes.map((r) => (
        <div key={r.exercicioId} className="flex items-center justify-between gap-3 rounded-2xl bg-superficie p-4">
          <span className="font-semibold">Recorde: {exercicio(r.exercicioId).nome}</span>
          <span className="font-titulo text-[28px] font-bold whitespace-nowrap text-verde">{kg(r.carga)} kg</span>
        </div>
      ))}

      <div className="text-center">
        <p className="font-titulo text-8xl leading-none font-bold text-amarelo">+{ganho}</p>
        <p className="text-sm text-apagado">
          {jogo.pontuam.has(sessao.id!)
            ? 'XP neste treino'
            : 'Sem XP extra: a meta já estava cumprida. Descanso também conta.'}
        </p>
      </div>

      {subiu && <p className="premio text-center font-titulo text-[28px] font-bold text-amarelo">Subiu para o nível {jogo.nivel}!</p>}
      <Nivel jogo={jogo} />

      {temBau &&
        (bau ? (
          <div role="status" className="premio rounded-2xl border-2 border-amarelo p-4 text-center">
            <p className="font-titulo text-[28px] leading-tight font-bold text-amarelo">{premio(bau).titulo}</p>
            <p>{premio(bau).detalhe}</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => abrirBau(sessao.id!)}
            className="flex flex-col items-center gap-2 rounded-2xl bg-superficie p-4 font-titulo text-2xl font-bold"
          >
            <svg viewBox="0 0 160 120" width="128" aria-hidden>
              <path d="M16 54V40a30 30 0 0 1 30-30h68a30 30 0 0 1 30 30v14z" className="fill-amarelo" />
              <rect x="16" y="58" width="128" height="52" rx="8" fill="#d99e0b" />
              <rect x="68" y="44" width="24" height="32" rx="6" className="fill-fundo" />
            </svg>
            Abrir baú
          </button>
        ))}

      <details className="rounded-2xl bg-superficie px-4">
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold">Ver séries</summary>
        <ul className="divide-y divide-linha">
          {sessao.ordem.map((id) => {
            const series = seriesDe(sessao, id)
            if (!series.length) return null
            return (
              <li key={id} className="py-3">
                <span className="block font-medium">{exercicio(id).nome}</span>
                <span className="block text-sm text-apagado">
                  {series.map((s) => `${kg(s.carga)} kg × ${s.reps}`).join(', ')}
                </span>
              </li>
            )
          })}
        </ul>
      </details>

      <div className="mt-auto flex flex-col gap-2">
        <BotaoDiscreto onClick={reabrir}>Desfazer última série</BotaoDiscreto>
        <Botao onClick={() => ir('', true)}>Concluir</Botao>
      </div>
    </>
  )
}
