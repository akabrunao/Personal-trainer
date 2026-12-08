import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db } from './db'
import { Execucao } from './telas/Execucao'
import { Fim } from './telas/Fim'
import { Hoje } from './telas/Hoje'
import { TrocarOrdem } from './telas/TrocarOrdem'

export function App() {
  const sessoes = useLiveQuery(() => db.sessoes.orderBy('inicio').toArray())
  const [rota, setRota] = useState(location.hash)

  useEffect(() => {
    const aoMudar = () => setRota(location.hash)
    addEventListener('hashchange', aoMudar)
    return () => removeEventListener('hashchange', aoMudar)
  }, [])

  const aberta = sessoes?.find((s) => !s.fim)
  const ultima = sessoes?.at(-1)
  if (!sessoes) return null

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      {aberta && rota === '#treino' ? (
        <Execucao sessoes={sessoes} sessao={aberta} />
      ) : aberta && rota === '#trocar' ? (
        <TrocarOrdem sessao={aberta} />
      ) : rota === '#fim' && ultima?.fim ? (
        <Fim sessao={ultima} />
      ) : (
        <Hoje sessoes={sessoes} />
      )}
    </main>
  )
}
