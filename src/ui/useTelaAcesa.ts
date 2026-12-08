import { useEffect } from 'react'

/** Mantém a tela ligada durante o treino, para o cronômetro e a vibração funcionarem. Exige HTTPS. */
export function useTelaAcesa() {
  useEffect(() => {
    let trava: WakeLockSentinel | undefined
    let saiu = false
    async function pedir() {
      if (document.hidden) return
      try {
        const nova = await navigator.wakeLock?.request('screen')
        if (saiu) await nova?.release()
        else trava = nova
      } catch {
        // Pouca bateria ou navegador sem suporte: o treino segue normalmente.
      }
    }
    void pedir()
    // O navegador solta a trava ao trocar de app.
    document.addEventListener('visibilitychange', pedir)
    return () => {
      saiu = true
      document.removeEventListener('visibilitychange', pedir)
      void trava?.release()
    }
  }, [])
}
