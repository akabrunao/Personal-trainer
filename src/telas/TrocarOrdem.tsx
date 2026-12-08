import { alterarSessao } from '../db'
import { exercicio, pendentes, prescricao, seriesDe, trocar, type Sessao } from '../logica/sessao'
import { Botao, Titulo, faixa } from '../ui/componentes'

export function TrocarOrdem({ sessao }: { sessao: Sessao }) {
  const lista = pendentes(sessao)
  const feitos = sessao.ordem.filter((id) => !lista.includes(id))

  async function escolher(id: string) {
    await alterarSessao(sessao.id!, (s) => trocar(s, id))
    history.back()
  }

  return (
    <>
      <header>
        <Titulo>Qual fazer agora?</Titulo>
        <p className="text-sm text-apagado">A mudança vale só para o treino de hoje.</p>
      </header>

      <ul className="grid gap-2">
        {lista.map((id, i) => {
          const feitas = seriesDe(sessao, id).length
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => escolher(id)}
                className="min-h-[72px] w-full rounded-2xl bg-superficie px-4 py-2 text-left"
              >
                <span className="block font-semibold">{exercicio(id).nome}</span>
                <span className="block text-sm text-apagado">
                  {i === 0 ? 'Atual. Se trocar, vira o próximo' : faixa(prescricao(sessao, id))}
                  {feitas > 0 && ` (${feitas} de ${prescricao(sessao, id).series} feitas)`}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {feitos.length > 0 && (
        <p className="text-sm text-apagado">Já feitos: {feitos.map((id) => exercicio(id).nome).join(', ')}.</p>
      )}

      <Botao className="mt-auto" onClick={() => history.back()}>
        Voltar sem trocar
      </Botao>
    </>
  )
}
