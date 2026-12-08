import { useState } from 'react'
import { treinos } from '../data/ficha'
import type { IdTreino } from '../data/tipos'
import { db, encerrarSessao } from '../db'
import { exercicio, novaSessao, proximoTreino, seriesDe, type Sessao } from '../logica/sessao'
import { Botao, BotaoDiscreto, Titulo, faixa } from '../ui/componentes'
import { ir } from '../ui/navegacao'

export function Hoje({ sessoes }: { sessoes: Sessao[] }) {
  const aberta = sessoes.find((s) => !s.fim)
  const sugerido = proximoTreino(sessoes.filter((s) => s.fim).length)
  const [escolhido, setEscolhido] = useState<IdTreino>()
  const [iniciando, setIniciando] = useState(false)
  const id = aberta?.treinoId ?? escolhido ?? sugerido
  const data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  async function comecar() {
    if (!aberta) {
      setIniciando(true)
      await db.sessoes.add(novaSessao(id, Date.now()))
    }
    ir('#treino')
  }

  return (
    <>
      <header>
        <p className="text-sm text-apagado first-letter:uppercase">{data}</p>
        <Titulo>{treinos[id].nome.replace(' · ', ', ')}</Titulo>
      </header>

      {!aberta && (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Escolher treino">
          {(['A', 'B'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === id}
              onClick={() => setEscolhido(t)}
              className={`min-h-12 rounded-2xl border-2 font-semibold ${t === id ? 'border-texto' : 'border-linha text-apagado'}`}
            >
              Treino {t}
              {t === sugerido && ' (da vez)'}
            </button>
          ))}
        </div>
      )}

      <ul className="divide-y divide-linha">
        {treinos[id].itens.map((item) => (
          <li key={item.exercicioId} className="flex min-h-12 items-center justify-between gap-3">
            <span className="font-medium">{exercicio(item.exercicioId).nome}</span>
            <span className="text-sm whitespace-nowrap text-apagado">
              {aberta ? `${seriesDe(aberta, item.exercicioId).length} de ${item.series}` : faixa(item)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        {aberta && (
          <BotaoDiscreto onClick={() => encerrarSessao(aberta)}>
            {aberta.series.length ? 'Encerrar treino' : 'Cancelar treino'}
          </BotaoDiscreto>
        )}
        <Botao onClick={comecar} disabled={iniciando && !aberta}>
          {aberta ? 'Continuar treino' : 'Começar treino'}
        </Botao>
      </div>
    </>
  )
}
