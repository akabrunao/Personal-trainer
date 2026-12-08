import { MIN_TREINOS_PARA_DESBLOQUEAR, filaDesbloqueio } from '../data/desbloqueio'
import { treinos } from '../data/ficha'
import { nomeDoGrupo } from '../data/grupos'
import type { Articulacao } from '../data/tipos'
import { compativel, type Ficha } from '../logica/ficha'
import { estadoDaLiberacao, type Desbloqueado } from '../logica/liberacao'
import { exercicio, type Sessao } from '../logica/sessao'
import { Titulo } from '../ui/componentes'

const conhecidos = [...new Set([...treinos.A.itens, ...treinos.B.itens].map((i) => i.exercicioId))]

interface Props {
  ficha: Ficha
  sessoes: Sessao[]
  desbloqueios: Desbloqueado[]
  restricoes: Articulacao[]
}

export function Biblioteca({ ficha, sessoes, desbloqueios, restricoes }: Props) {
  const liberados = [...conhecidos, ...desbloqueios.map((d) => d.exercicioId)]
  const naFicha = new Set(Object.values(ficha).flatMap((t) => t.itens.map((i) => i.exercicioId)))
  const { proximo, diasRestantes, treinosFeitos } = estadoDaLiberacao(sessoes, desbloqueios, Date.now(), restricoes)
  const bloqueados = filaDesbloqueio.filter((d) => !liberados.includes(d.exercicioId))
  const feitos = Math.min(treinosFeitos, MIN_TREINOS_PARA_DESBLOQUEAR)

  return (
    <>
      <Titulo>Biblioteca</Titulo>

      {proximo && (
        <section className="rounded-2xl bg-superficie p-4">
          <p className="text-sm text-apagado">
            {diasRestantes > 0
              ? `Próximo desbloqueio em ${diasRestantes} ${diasRestantes === 1 ? 'dia' : 'dias'}`
              : 'Próximo desbloqueio quando completar os treinos'}
          </p>
          <h2 className="font-titulo text-[28px] leading-tight font-bold">{exercicio(proximo).nome}</h2>
          <p className="text-sm text-apagado">
            {feitos} de {MIN_TREINOS_PARA_DESBLOQUEAR} treinos no período
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-lg bg-linha">
            <div className="h-full bg-amarelo" style={{ width: `${(feitos / MIN_TREINOS_PARA_DESBLOQUEAR) * 100}%` }} />
          </div>
        </section>
      )}

      <section>
        <h2 className="font-titulo text-xl font-bold">Liberados</h2>
        <ul className="divide-y divide-linha">
          {liberados.map((id) => (
            <li key={id}>
              <a href={`#exercicio/${id}`} className="flex min-h-14 items-center justify-between gap-3">
                <span className="font-medium">{exercicio(id).nome}</span>
                <span className="text-right text-sm text-apagado">
                  {!compativel(id, restricoes) ? 'Pausado por dor' : naFicha.has(id) ? nomeDoGrupo[exercicio(id).grupo] : 'Fora da ficha'}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {bloqueados.length > 0 && (
        <section>
          <h2 className="font-titulo text-xl font-bold">Próximos, em ordem</h2>
          <ul className="divide-y divide-linha text-apagado">
            {bloqueados.map(({ exercicioId }) => (
              <li key={exercicioId} className="flex min-h-14 items-center justify-between gap-3">
                <span className="font-medium">{exercicio(exercicioId).nome}</span>
                <span className="text-sm">{compativel(exercicioId, restricoes) ? 'Bloqueado' : 'Pausado por dor'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
