import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { exercicios } from './data/exercicios'
import { db, lerRestricoes, liberarSeForHora } from './db'
import { montarFicha } from './logica/ficha'
import { calcular } from './logica/jogo'
import { Biblioteca } from './telas/Biblioteca'
import { Novidade } from './telas/Novidade'
import { Perfil } from './telas/Perfil'
import { Progresso } from './telas/Progresso'
import { Detalhe } from './telas/Detalhe'
import { Execucao } from './telas/Execucao'
import { Fim } from './telas/Fim'
import { Hoje } from './telas/Hoje'
import { TrocarOrdem } from './telas/TrocarOrdem'
import { NavInferior } from './ui/NavInferior'

export function App() {
  const sessoes = useLiveQuery(() => db.sessoes.orderBy('inicio').toArray())
  const desbloqueios = useLiveQuery(() => db.desbloqueios.orderBy('em').toArray())
  const baus = useLiveQuery(() => db.baus.toArray())
  const medidas = useLiveQuery(() => db.medidas.orderBy('dia').toArray())
  const restricoes = useLiveQuery(lerRestricoes)
  const [rota, setRota] = useState(location.hash)
  const [reaberto, setReaberto] = useState(0)
  const { ficha, historico } = useMemo(
    () => montarFicha(desbloqueios?.map((d) => d.exercicioId) ?? [], restricoes),
    [desbloqueios, restricoes],
  )

  // O app pode ficar aberto de um dia para o outro: confere de novo ao voltar para ele.
  useEffect(() => {
    const aoVoltar = () => !document.hidden && setReaberto((n) => n + 1)
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [])

  // `reaberto` entra para a semana virar com o app aberto.
  const jogo = useMemo(() => calcular(sessoes ?? [], baus ?? [], Date.now()), [sessoes, baus, reaberto])

  useEffect(() => {
    void liberarSeForHora()
  }, [sessoes, reaberto, restricoes])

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
  if (!sessoes || !desbloqueios || !baus || !medidas || !restricoes) return null

  const detalhe = exercicios.find((e) => rota === `#exercicio/${e.id}`)?.id
  const emTreino = aberta && (rota === '#treino' || rota === '#trocar')
  const noResumo = rota === '#fim' && ultima?.fim
  const naBiblioteca = rota === '#biblioteca' || detalhe !== undefined
  const indiceNovo = desbloqueios.findIndex((d) => !d.visto)
  const noPerfil = rota === '#perfil'
  const noProgresso = rota === '#progresso' || rota === '#corpo'
  const aba = naBiblioteca ? '#biblioteca' : noProgresso ? '#progresso' : noPerfil ? '#perfil' : ''
  // O aviso de exercício novo aparece na tela Hoje.
  const novidade = !emTreino && !noResumo && aba === '' && indiceNovo >= 0

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-4 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        {aberta && rota === '#treino' ? (
          <Execucao sessoes={sessoes} sessao={aberta} />
        ) : aberta && rota === '#trocar' ? (
          <TrocarOrdem sessao={aberta} />
        ) : noResumo ? (
          <Fim sessao={ultima} sessoes={sessoes} baus={baus} jogo={jogo} />
        ) : novidade ? (
          <Novidade id={desbloqueios[indiceNovo].exercicioId} mudancas={historico[indiceNovo]} />
        ) : detalhe ? (
          <Detalhe key={detalhe} id={detalhe} />
        ) : naBiblioteca ? (
          <Biblioteca ficha={ficha} sessoes={sessoes} desbloqueios={desbloqueios} restricoes={restricoes} />
        ) : noProgresso ? (
          <Progresso sessoes={sessoes} medidas={medidas} corpo={rota === '#corpo'} />
        ) : noPerfil ? (
          <Perfil jogo={jogo} restricoes={restricoes} />
        ) : (
          <Hoje sessoes={sessoes} ficha={ficha} jogo={jogo} baus={baus} medidas={medidas} />
        )}
      </main>
      {!emTreino && !noResumo && !novidade && <NavInferior ativa={aba} />}
    </div>
  )
}
