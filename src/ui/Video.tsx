import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { conteudo } from '../data/conteudo'
import { db } from '../db'

/** O vídeo escolhido pela pessoa tem prioridade sobre o padrão. */
export function Video({ exercicioId, nome }: { exercicioId: string; nome: string }) {
  const proprio = useLiveQuery(async () => (await db.videos.get(exercicioId)) ?? null, [exercicioId])
  const id = proprio?.youtubeId ?? conteudo[exercicioId].video
  if (proprio === undefined) return <div className="aspect-video w-full shrink-0 rounded-2xl bg-superficie" />
  return <Player key={id} id={id} nome={nome} inicio={proprio ? 0 : (conteudo[exercicioId].inicio ?? 0)} />
}

/** Mostra só a miniatura até o toque, para não carregar o player à toa. */
function Player({ id, nome, inicio }: { id: string; nome: string; inicio: number }) {
  const [tocando, setTocando] = useState(false)

  return (
    <div className="shrink-0">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-superficie">
        {tocando ? (
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&start=${inicio}`}
            title={`Vídeo: ${nome}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" className="absolute inset-0 size-full" onClick={() => setTocando(true)} aria-label={`Tocar vídeo: ${nome}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="size-full object-cover" />
            <span className="absolute top-1/2 left-1/2 grid h-14 w-20 -translate-1/2 place-items-center rounded-2xl bg-fundo/85 text-2xl">▶</span>
          </button>
        )}
      </div>
      <a
        className="flex min-h-12 items-center justify-end text-sm text-apagado underline"
        href={`https://www.youtube.com/watch?v=${id}${inicio ? `&t=${inicio}s` : ''}`}
        target="_blank"
        rel="noreferrer"
      >
        Abrir no YouTube
      </a>
    </div>
  )
}
