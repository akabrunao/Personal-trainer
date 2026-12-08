import { useState, type FormEvent } from 'react'
import { db } from '../db'
import { dia } from '../logica/liberacao'
import { LIMITES, diasParaMedir, lerNumero, type Medida } from '../logica/medidas'
import { Botao, kg } from '../ui/componentes'
import { Linha, dataCurta } from '../ui/graficos'

const bloco = 'rounded-2xl bg-superficie p-4'
const tituloDoBloco = 'mb-2 font-titulo text-xl font-bold'
const campo = 'min-h-14 w-full rounded-lg border border-linha bg-fundo px-3 text-2xl'

export function Corpo({ medidas }: { medidas: Medida[] }) {
  const [peso, setPeso] = useState('')
  const [gordura, setGordura] = useState('')
  const [aviso, setAviso] = useState('')
  const faltam = diasParaMedir(medidas, Date.now())
  const comGordura = medidas.filter((m) => m.gordura !== undefined)

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    const p = lerNumero(peso, LIMITES.peso)
    const g = gordura.trim() ? lerNumero(gordura, LIMITES.gordura) : undefined
    if (p === null) return setAviso(`Confira o peso: de ${LIMITES.peso.min} a ${LIMITES.peso.max} kg.`)
    if (g === null) return setAviso(`Confira a gordura: de ${LIMITES.gordura.min} a ${LIMITES.gordura.max}%.`)
    const agora = Date.now()
    await db.medidas.put({ dia: dia(agora), data: agora, peso: p, gordura: g })
    setPeso('')
    setGordura('')
    setAviso('Medição salva.')
  }

  return (
    <>
      <form onSubmit={salvar} className={`${bloco} flex flex-col gap-3`} noValidate>
        <div>
          <h2 className="font-titulo text-xl font-bold">Nova medição</h2>
          <p className="text-sm text-apagado">
            {faltam === 0 ? 'Está na hora de medir.' : `Próxima em ${faltam} ${faltam === 1 ? 'dia' : 'dias'}.`} Para comparar bem, meça de
            manhã, em jejum, depois do banheiro e antes de treinar.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-apagado">
            Peso (kg)
            <input inputMode="decimal" value={peso} onChange={(e) => setPeso(e.target.value)} className={`${campo} text-texto`} />
          </label>
          <label className="text-sm text-apagado">
            Gordura (%)
            <input inputMode="decimal" value={gordura} onChange={(e) => setGordura(e.target.value)} className={`${campo} text-texto`} />
          </label>
        </div>
        <p role="status" className="text-sm">
          {aviso}
        </p>
        <Botao type="submit" disabled={!peso.trim()}>
          Salvar medição
        </Botao>
      </form>

      {medidas.length > 0 && (
        <section className={bloco}>
          <h2 className={tituloDoBloco}>Peso</h2>
          <Linha rotulo="Peso por medição" unidade=" kg" pontos={medidas.map((m) => ({ data: m.data, valor: m.peso }))} />
        </section>
      )}

      {comGordura.length > 0 && (
        <section className={bloco}>
          <h2 className={tituloDoBloco}>Gordura corporal</h2>
          <Linha rotulo="Gordura por medição" unidade="%" pontos={comGordura.map((m) => ({ data: m.data, valor: m.gordura! }))} />
          <p className="mt-2 text-sm text-apagado">A balança estima a gordura: olhe a tendência de meses, não um número isolado.</p>
        </section>
      )}

      {medidas.length > 0 && (
        <section className={bloco}>
          <h2 className={tituloDoBloco}>Histórico</h2>
          <ul className="divide-y divide-linha">
            {[...medidas].reverse().map((m) => (
              <li key={m.dia} className="flex min-h-14 items-center justify-between gap-3">
                <span className="text-sm text-apagado">{dataCurta(m.data)}</span>
                <span className="ml-auto">
                  {kg(m.peso)} kg{m.gordura !== undefined && `, ${kg(m.gordura)}%`}
                </span>
                <button
                  type="button"
                  className="min-h-12 text-sm text-apagado underline"
                  aria-label={`Apagar medição de ${dataCurta(m.data)}`}
                  onClick={() => db.medidas.delete(m.dia)}
                >
                  Apagar
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
