import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { exercicios } from './data/exercicios'
import { db } from './db'
import { Biblioteca } from './telas/Biblioteca'
import { Detalhe } from './telas/Detalhe'
import { Execucao } from './telas/Execucao'
import { Fim } from './telas/Fim'
import { Hoje } from './telas/Hoje'
import { TrocarOrdem } from './telas/TrocarOrdem'
import { NavInferior } from './ui/NavInferior'

export function App() {
  const sessoes = useLiveQuery(() => db.sessoes.orderBy('inicio').toArray())
  const [rota, setRota] = useState(location.hash)

  useEffect(() => {
    const aoMudar = () => {
      setRota(location.hash)
      scrollTo(0, 0)
    }
    addEventListener('hashchange', aoMudar)
    return () => removeEventListener('hashchange', aoMudar)
  }, [])

  const aberta = sessoes?.find((s) => !s.fim)
  const ultima = sessoes?.at(-1)
  if (!sessoes) return null

  const detalhe = exercicios.find((e) => rota === `#exercicio/${e.id}`)?.id
  const emTreino = aberta && (rota === '#treino' || rota === '#trocar')
  const noResumo = rota === '#fim' && ultima?.fim
  const naBiblioteca = rota === '#biblioteca' || detalhe !== undefined

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-4 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        {aberta && rota === '#treino' ? (
          <Execucao sessoes={sessoes} sessao={aberta} />
        ) : aberta && rota === '#trocar' ? (
          <TrocarOrdem sessao={aberta} />
        ) : noResumo ? (
          <Fim sessao={ultima} />
        ) : detalhe ? (
          <Detalhe key={detalhe} id={detalhe} />
        ) : naBiblioteca ? (
          <Biblioteca />
        ) : (
          <Hoje sessoes={sessoes} />
        )}
      </main>
      {!emTreino && !noResumo && <NavInferior ativa={naBiblioteca ? '#biblioteca' : ''} />}
    </div>
  )
}
