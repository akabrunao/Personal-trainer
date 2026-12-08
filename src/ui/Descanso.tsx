import { useEffect, useState } from 'react'
import { alterarSessao } from '../db'

/** Conta a partir do horário de término, então continua certo se o celular bloquear. */
export function Descanso({ ate, sessaoId }: { ate: number; sessaoId: number }) {
  const [agora, setAgora] = useState(Date.now)
  const resta = Math.max(0, Math.ceil((ate - agora) / 1000))
  const acabou = resta === 0

  useEffect(() => {
    setAgora(Date.now())
    const t = setInterval(() => setAgora(Date.now()), 250)
    return () => clearInterval(t)
  }, [ate])

  useEffect(() => {
    // Vibra só se acabou agora, não ao reabrir um descanso antigo.
    if (acabou && Date.now() - ate < 2000) navigator.vibrate?.([300, 150, 300])
  }, [acabou, ate])

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-superficie py-2 pr-2 pl-4">
      <span className="text-sm text-apagado" aria-live="polite">
        {acabou ? 'Descanso terminado' : 'Descanso'}
      </span>
      <span role="timer" className="font-titulo text-[40px] leading-none font-bold">
        {Math.floor(resta / 60)}:{String(resta % 60).padStart(2, '0')}
      </span>
      <button
        type="button"
        className="min-h-12 min-w-16 text-sm text-apagado"
        onClick={() => alterarSessao(sessaoId, (s) => ({ ...s, descanso: undefined }))}
      >
        {acabou ? 'Fechar' : 'Pular'}
      </button>
    </div>
  )
}
