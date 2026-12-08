import { useState } from 'react'
import { kg } from './componentes'

interface Props {
  rotulo: string
  legenda: string
  valor: number
  passo: number
  grande?: boolean
  inteiro?: boolean
  aoMudar: (valor: number) => void
}

const botao = 'h-[72px] rounded-2xl bg-superficie text-4xl font-semibold'

export function Passo({ rotulo, legenda, valor, passo, grande, inteiro, aoMudar }: Props) {
  /** Texto enquanto se digita; fora disso mostra o valor formatado. */
  const [digitando, setDigitando] = useState<string>()
  const limitar = (n: number) => {
    const positivo = Math.max(0, Math.min(999, n))
    return inteiro ? Math.round(positivo) : Math.round(positivo * 100) / 100
  }

  return (
    <div className="grid grid-cols-[72px_1fr_72px] items-center text-center">
      <button type="button" className={botao} aria-label={`Diminuir: ${rotulo}`} onClick={() => aoMudar(limitar(valor - passo))}>
        −
      </button>
      <label>
        <input
          aria-label={rotulo}
          inputMode={inteiro ? 'numeric' : 'decimal'}
          className={`w-full bg-transparent text-center font-titulo leading-none font-bold ${grande ? 'text-8xl' : 'text-6xl'}`}
          value={digitando ?? kg(valor)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDigitando(e.target.value)
            const n = Number(e.target.value.replace(',', '.'))
            if (Number.isFinite(n)) aoMudar(limitar(n))
          }}
          onBlur={() => setDigitando(undefined)}
        />
        <span className="text-sm text-apagado">{legenda}</span>
      </label>
      <button type="button" className={botao} aria-label={`Aumentar: ${rotulo}`} onClick={() => aoMudar(limitar(valor + passo))}>
        +
      </button>
    </div>
  )
}
