import { alterarSessao } from '../db'
import { desfazer, exercicio, seriesDe, type Sessao } from '../logica/sessao'
import { Botao, Titulo, kg } from '../ui/componentes'
import { ir } from '../ui/navegacao'

export function Fim({ sessao }: { sessao: Sessao }) {
  const minutos = Math.max(1, Math.round((sessao.fim! - sessao.inicio) / 60000))

  async function reabrir() {
    await alterarSessao(sessao.id!, desfazer)
    ir('#treino', true)
  }

  return (
    <>
      <header>
        <Titulo>{`Treino ${sessao.treinoId} feito`}</Titulo>
        <p className="text-apagado">
          {minutos} min, {sessao.series.length} séries
        </p>
      </header>

      <ul className="divide-y divide-linha">
        {sessao.ordem.map((id) => {
          const series = seriesDe(sessao, id)
          if (!series.length) return null
          return (
            <li key={id} className="py-3">
              <span className="block font-medium">{exercicio(id).nome}</span>
              <span className="block text-sm text-apagado">
                {series.map((s) => `${kg(s.carga)} kg × ${s.reps}`).join(', ')}
              </span>
            </li>
          )
        })}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        <button type="button" className="min-h-12 text-sm text-apagado underline" onClick={reabrir}>
          Desfazer última série
        </button>
        <Botao onClick={() => ir('', true)}>Concluir</Botao>
      </div>
    </>
  )
}
