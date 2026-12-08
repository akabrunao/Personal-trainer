import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { conteudo } from '../data/conteudo'
import { nomeDoGrupo } from '../data/grupos'
import { db } from '../db'
import { exercicio } from '../logica/sessao'
import { idDoYoutube } from '../logica/youtube'
import { Botao, BotaoDiscreto, Titulo } from '../ui/componentes'
import { Video } from '../ui/Video'

export function Detalhe({ id }: { id: string }) {
  const e = exercicio(id)
  const proprio = useLiveQuery(() => db.videos.get(id), [id])
  const [link, setLink] = useState('')
  const [aviso, setAviso] = useState('')

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    const youtubeId = idDoYoutube(link)
    if (!youtubeId) return setAviso('Não reconheci esse link. Cole o endereço de um vídeo do YouTube.')
    await db.videos.put({ exercicioId: id, youtubeId })
    setLink('')
    setAviso('Vídeo trocado.')
  }

  return (
    <>
      <a href="#biblioteca" className="flex min-h-12 items-center text-apagado">
        Voltar para a biblioteca
      </a>
      <header>
        <Titulo>{e.nome}</Titulo>
        <p className="text-apagado">{nomeDoGrupo[e.grupo]}</p>
      </header>

      <Video exercicioId={id} nome={e.nome} />

      <ul className="list-disc space-y-2 pl-5">
        {conteudo[id].dicas.map((dica) => (
          <li key={dica}>{dica}</li>
        ))}
      </ul>

      <form onSubmit={salvar} className="flex flex-col gap-2 rounded-2xl bg-superficie p-4">
        <label htmlFor="link" className="font-semibold">
          Usar outro vídeo
        </label>
        <input
          id="link"
          type="url"
          inputMode="url"
          value={link}
          onChange={(ev) => setLink(ev.target.value)}
          placeholder="https://youtu.be/..."
          className="min-h-12 rounded-lg border border-linha bg-fundo px-3"
        />
        <p role="status" className="text-sm text-apagado">
          {aviso}
        </p>
        <Botao type="submit" disabled={!link}>
          Salvar vídeo
        </Botao>
        {proprio && (
          <BotaoDiscreto
            onClick={async () => {
              await db.videos.delete(id)
              setAviso('Vídeo padrão restaurado.')
            }}
          >
            Voltar ao vídeo padrão
          </BotaoDiscreto>
        )}
      </form>
    </>
  )
}
