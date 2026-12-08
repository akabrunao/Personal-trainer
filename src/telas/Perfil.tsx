import { MAX_ESCUDOS } from '../data/jogo'
import type { Articulacao } from '../data/tipos'
import type { Jogo } from '../logica/jogo'
import { CopiaDeSeguranca, Instalar, Limitacoes } from '../ui/Ajustes'
import { Titulo } from '../ui/componentes'
import { Nivel } from '../ui/Nivel'

const borda: Record<string, string> = {
  vermelho: 'border-vermelho',
  azul: 'border-azul',
  amarelo: 'border-amarelo',
  verde: 'border-verde',
}

export function Perfil({ jogo, restricoes }: { jogo: Jogo; restricoes: Articulacao[] }) {
  return (
    <>
      <Titulo>Perfil</Titulo>
      <Nivel jogo={jogo} />

      <section className="rounded-2xl bg-superficie p-4">
        <h2 className="font-titulo text-xl font-bold">Missões da semana</h2>
        <ul className="divide-y divide-linha">
          {jogo.missoes.map((m) => (
            <li key={m.nome} className="flex min-h-14 items-center justify-between gap-3">
              <span>
                <span className="block font-medium">{m.nome}</span>
                <span className="block text-sm text-apagado">+{m.xp} XP</span>
              </span>
              <span className={`text-sm whitespace-nowrap ${m.feito >= m.meta ? 'font-semibold text-amarelo' : 'text-apagado'}`}>
                {m.feito >= m.meta ? 'Cumprida' : `${m.feito} de ${m.meta}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-superficie p-4">
        <span>
          <span className="block font-semibold">Escudos de sequência</span>
          <span className="block text-sm text-apagado">Protegem uma semana incompleta. Máximo de {MAX_ESCUDOS}.</span>
        </span>
        <span className="font-titulo text-[40px] font-bold">{jogo.escudos}</span>
      </div>

      <section>
        <h2 className="mb-2 font-titulo text-xl font-bold">Conquistas</h2>
        <ul className="grid grid-cols-3 gap-x-2 gap-y-4 text-center text-sm">
          {jogo.conquistas.map((c) => (
            <li key={c.nome} className={c.ganha ? '' : 'text-apagado'}>
              <span className={`mx-auto mb-1 block size-14 rounded-full border-8 ${c.ganha ? borda[c.cor] : 'border-linha'}`} />
              {c.nome}
              <span className="sr-only">{c.ganha ? ', conquistada' : ', bloqueada'}</span>
            </li>
          ))}
        </ul>
      </section>

      <Instalar />
      <Limitacoes restricoes={restricoes} />
      <CopiaDeSeguranca />
    </>
  )
}
