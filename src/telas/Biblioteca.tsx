import { filaDesbloqueio } from '../data/desbloqueio'
import { treinos } from '../data/ficha'
import { nomeDoGrupo } from '../data/grupos'
import { exercicio } from '../logica/sessao'
import { Titulo } from '../ui/componentes'

const liberados = [...new Set([...treinos.A.itens, ...treinos.B.itens].map((i) => i.exercicioId))]

export function Biblioteca() {
  return (
    <>
      <Titulo>Biblioteca</Titulo>

      <section>
        <h2 className="font-titulo text-xl font-bold">Liberados</h2>
        <ul className="divide-y divide-linha">
          {liberados.map((id) => (
            <li key={id}>
              <a href={`#exercicio/${id}`} className="flex min-h-14 items-center justify-between gap-3">
                <span className="font-medium">{exercicio(id).nome}</span>
                <span className="text-right text-sm text-apagado">{nomeDoGrupo[exercicio(id).grupo]}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-titulo text-xl font-bold">Próximos, em ordem</h2>
        <ul className="divide-y divide-linha text-apagado">
          {filaDesbloqueio.map(({ exercicioId }) => (
            <li key={exercicioId} className="flex min-h-14 items-center justify-between gap-3">
              <span className="font-medium">{exercicio(exercicioId).nome}</span>
              <span className="text-sm">Bloqueado</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
