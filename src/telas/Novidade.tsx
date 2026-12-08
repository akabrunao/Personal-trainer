import { conteudo } from '../data/conteudo'
import { db } from '../db'
import type { Mudanca } from '../logica/ficha'
import { exercicio } from '../logica/sessao'
import { Botao, Titulo } from '../ui/componentes'
import { Video } from '../ui/Video'

const frase = (m: Mudanca) => {
  const nome = exercicio(m.exercicioId).nome
  if (m.tipo === 'entrou') return `${nome} entrou no treino ${m.treino}, com ${m.series} séries.`
  if (m.tipo === 'saiu') return `${nome} saiu do treino ${m.treino}.`
  return `${nome} passou a ter ${m.series} séries no treino ${m.treino}.`
}

export function Novidade({ id, mudancas }: { id: string; mudancas: Mudanca[] }) {
  const { nome } = exercicio(id)

  return (
    <>
      <header>
        <p className="font-titulo text-2xl font-bold text-amarelo">Novo exercício desbloqueado!</p>
        <Titulo>{nome}</Titulo>
      </header>

      <Video exercicioId={id} nome={nome} />

      <ul className="list-disc space-y-1 pl-5">
        {conteudo[id].dicas.map((dica) => (
          <li key={dica}>{dica}</li>
        ))}
      </ul>

      <section className="rounded-2xl bg-superficie p-4">
        <h2 className="font-titulo text-xl font-bold">O que mudou na ficha</h2>
        <ul className="text-sm text-apagado">
          {mudancas.map((m, i) => (
            <li key={i}>{frase(m)}</li>
          ))}
        </ul>
      </section>

      <Botao className="mt-auto" onClick={() => db.desbloqueios.update(id, { visto: true })}>
        Entendi
      </Botao>
    </>
  )
}
