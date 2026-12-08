import type { Jogo } from '../logica/jogo'

export const Nivel = ({ jogo }: { jogo: Jogo }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3">
      <b className="font-semibold">
        Nível {jogo.nivel}, {jogo.titulo}
      </b>
      <span className="text-sm whitespace-nowrap text-apagado">
        {jogo.xpNoNivel} de {jogo.xpDoNivel} XP
      </span>
    </div>
    <div className="mt-2 h-2 overflow-hidden rounded-lg bg-linha">
      <div className="h-full bg-amarelo transition-[width] duration-700" style={{ width: `${(jogo.xpNoNivel / jogo.xpDoNivel) * 100}%` }} />
    </div>
  </div>
)
