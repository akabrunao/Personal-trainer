import { useState } from 'react'
import type { Medida } from '../logica/medidas'
import { frequencia, historicoDeCarga, recordesPessoais, volumeSemanal } from '../logica/estatisticas'
import { exercicio, type Sessao } from '../logica/sessao'
import { Titulo, kg } from '../ui/componentes'
import { Barras, Calendario, Linha, dataCurta } from '../ui/graficos'
import { Corpo } from './Corpo'

const bloco = 'rounded-2xl bg-superficie p-4'
const tituloDoBloco = 'mb-2 font-titulo text-xl font-bold'

const abas = [
  { href: '#progresso', nome: 'Treino' },
  { href: '#corpo', nome: 'Corpo' },
]

export function Progresso({ sessoes, medidas, corpo }: { sessoes: Sessao[]; medidas: Medida[]; corpo: boolean }) {
  return (
    <>
      <Titulo>Progresso</Titulo>
      <nav className="grid grid-cols-2 gap-2" aria-label="O que acompanhar">
        {abas.map((a) => {
          const ativa = (a.href === '#corpo') === corpo
          return (
            <a
              key={a.href}
              href={a.href}
              aria-current={ativa ? 'page' : undefined}
              className={`grid min-h-12 place-items-center rounded-2xl border-2 font-semibold ${ativa ? 'border-texto' : 'border-linha text-apagado'}`}
            >
              {a.nome}
            </a>
          )
        })}
      </nav>
      {corpo ? <Corpo medidas={medidas} /> : <Treino sessoes={sessoes} />}
    </>
  )
}

function Treino({ sessoes }: { sessoes: Sessao[] }) {
  const encerradas = sessoes.filter((s) => s.fim)
  // Os exercícios do treino mais recente primeiro.
  const feitos = [...new Set([...encerradas].reverse().flatMap((s) => s.series.map((x) => x.exercicioId)))]
  const [escolhido, setEscolhido] = useState<string>()
  const id = escolhido ?? feitos[0]

  if (!id) {
    return (
      <>
        <p className="text-apagado">Termine o primeiro treino e seus gráficos aparecem aqui.</p>
        <a href="#" className="flex min-h-16 items-center justify-center rounded-2xl bg-texto font-titulo text-2xl font-bold text-fundo">
          Ir para o treino
        </a>
      </>
    )
  }

  const historico = historicoDeCarga(encerradas, id)
  const recordes = recordesPessoais(encerradas)

  return (
    <>
      <section className={bloco}>
        <label htmlFor="exercicio" className={`${tituloDoBloco} block`}>
          Carga por exercício
        </label>
        <select
          id="exercicio"
          value={id}
          onChange={(e) => setEscolhido(e.target.value)}
          className="mb-3 min-h-12 w-full rounded-lg border border-linha bg-fundo px-3"
        >
          {feitos.map((f) => (
            <option key={f} value={f}>
              {exercicio(f).nome}
            </option>
          ))}
        </select>
        <Linha
          key={id}
          rotulo="Carga por treino"
          unidade=" kg"
          pontos={historico.map((p) => ({ data: p.data, valor: p.carga, nota: `× ${p.reps}` }))}
        />
        <details className="mt-2">
          <summary className="flex min-h-12 cursor-pointer items-center text-sm text-apagado underline">Ver em tabela</summary>
          <table className="w-full text-sm">
            <thead className="text-left text-apagado">
              <tr>
                <th className="py-1 font-medium">Data</th>
                <th className="text-right font-medium">Carga</th>
                <th className="text-right font-medium">Repetições</th>
              </tr>
            </thead>
            <tbody>
              {[...historico].reverse().map((p) => (
                <tr key={p.data} className="border-t border-linha">
                  <td className="py-2">{dataCurta(p.data)}</td>
                  <td className="text-right">{kg(p.carga)} kg</td>
                  <td className="text-right">{p.reps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <section className={bloco}>
        <h2 className={tituloDoBloco}>Volume semanal</h2>
        <Barras semanas={volumeSemanal(encerradas, Date.now())} />
      </section>

      <section className={bloco}>
        <h2 className={tituloDoBloco}>Frequência</h2>
        <Calendario dias={frequencia(encerradas, Date.now())} />
      </section>

      <section className={bloco}>
        <h2 className={tituloDoBloco}>Recordes</h2>
        <ul className="divide-y divide-linha">
          {recordes.map((r) => (
            <li key={r.exercicioId} className="flex min-h-14 items-center justify-between gap-3">
              <span>
                <span className="block font-medium">{exercicio(r.exercicioId).nome}</span>
                <span className="block text-sm text-apagado">{dataCurta(r.data)}</span>
              </span>
              <span className="font-titulo text-[28px] font-bold whitespace-nowrap">{kg(r.carga)} kg</span>
            </li>
          ))}
        </ul>
        {recordes.length === 0 && <p className="text-sm text-apagado">Registre uma carga para ver seu primeiro recorde.</p>}
      </section>
    </>
  )
}
