import { useEffect, useState } from 'react'
import { conteudo } from '../data/conteudo'
import { alterarSessao } from '../db'
import {
  atual,
  desfazer,
  exercicio,
  pendentes,
  prescricao,
  registrar,
  seriesDe,
  valoresIniciais,
  type Sessao,
} from '../logica/sessao'
import { Descanso } from '../ui/Descanso'
import { Passo } from '../ui/Passo'
import { Video } from '../ui/Video'
import { Botao, BotaoDiscreto, Titulo, faixa, kg } from '../ui/componentes'
import { ir } from '../ui/navegacao'

export function Execucao({ sessoes, sessao }: { sessoes: Sessao[]; sessao: Sessao }) {
  const id = atual(sessao)
  if (!id) return null
  // A chave reinicia carga e repetições quando o exercício muda.
  return <Exercicio key={id} id={id} sessoes={sessoes} sessao={sessao} />
}

function Exercicio({ id, sessoes, sessao }: { id: string; sessoes: Sessao[]; sessao: Sessao }) {
  const inicial = valoresIniciais(sessoes, sessao, id)
  const [valores, setValores] = useState(inicial)
  const [travado, setTravado] = useState(false)
  const [verVideo, setVerVideo] = useState(false)
  const p = prescricao(sessao, id)
  const feitas = seriesDe(sessao, id)
  const posicao = sessao.ordem.indexOf(id) + 1

  // Evita que um toque duplo registre duas séries.
  useEffect(() => {
    if (!travado) return
    const t = setTimeout(() => setTravado(false), 800)
    return () => clearTimeout(t)
  }, [travado])

  async function registrarSerie() {
    setTravado(true)
    const nova = await alterarSessao(sessao.id!, (s) =>
      atual(s) === id ? registrar(s, valores.carga, valores.reps, Date.now()) : s,
    )
    if (nova?.fim) ir('#fim', true)
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className="min-h-12 pr-4 text-apagado" onClick={() => ir('')}>
          Sair
        </button>
        <span className="text-sm text-apagado">
          Exercício {posicao} de {sessao.ordem.length}
        </span>
        <BotaoDiscreto onClick={() => ir('#trocar')} disabled={pendentes(sessao).length < 2}>
          Trocar ordem
        </BotaoDiscreto>
      </div>

      <header>
        <Titulo>{exercicio(id).nome}</Titulo>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-apagado">{faixa(p)} reps</p>
          <div className="flex gap-2">
            {sessao.series.length > 0 && (
              <BotaoDiscreto className="text-sm" onClick={() => alterarSessao(sessao.id!, desfazer)}>
                Desfazer série
              </BotaoDiscreto>
            )}
            <BotaoDiscreto className="text-sm" aria-expanded={verVideo} onClick={() => setVerVideo((v) => !v)}>
              {verVideo ? 'Fechar vídeo' : 'Ver vídeo'}
            </BotaoDiscreto>
          </div>
        </div>
      </header>

      {verVideo && <Video exercicioId={id} nome={exercicio(id).nome} />}
      <p className="text-sm">{conteudo[id].dicas.join(' ')}</p>

      <ol className="grid auto-cols-fr grid-flow-col gap-2 text-center text-sm">
        {Array.from({ length: p.series }, (_, i) => {
          const serie = feitas[i]
          const estilo = serie
            ? 'border-superficie bg-superficie'
            : i === feitas.length
              ? 'border-texto'
              : 'border-linha text-apagado'
          return (
            <li key={i} className={`rounded-lg border-2 py-2 ${estilo}`}>
              {serie ? `${kg(serie.carga)} kg × ${serie.reps}` : `Série ${i + 1}`}
            </li>
          )
        })}
      </ol>

      <Passo
        rotulo="Carga em kg"
        legenda={`kg, ${inicial.motivo}`}
        valor={valores.carga}
        passo={exercicio(id).incrementoKg}
        grande
        aoMudar={(carga) => setValores((v) => ({ ...v, carga }))}
      />
      <Passo
        rotulo="Repetições"
        legenda="repetições"
        valor={valores.reps}
        passo={1}
        inteiro
        aoMudar={(reps) => setValores((v) => ({ ...v, reps }))}
      />

      <div className="sticky bottom-0 -mb-4 mt-auto flex flex-col gap-2 bg-fundo pt-2 pb-4">
        {sessao.descanso && <Descanso ate={sessao.descanso.ate} sessaoId={sessao.id!} />}
        <Botao onClick={registrarSerie} disabled={travado || valores.reps < 1}>
          Registrar série
        </Botao>
      </div>
    </div>
  )
}
