import { useSyncExternalStore } from 'react'

interface PedidoDeInstalacao extends Event {
  prompt: () => Promise<unknown>
}

let pedido: PedidoDeInstalacao | null = null
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((f) => f())

// O Chrome dispara isto cedo, antes de a tela Perfil existir: por isso fica guardado aqui.
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  pedido = e as PedidoDeInstalacao
  avisar()
})
addEventListener('appinstalled', () => {
  pedido = null
  avisar()
})

export function useInstalacao() {
  const disponivel = useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => pedido !== null,
  )
  const instalado = matchMedia('(display-mode: standalone)').matches

  async function instalar() {
    await pedido?.prompt()
    pedido = null
    avisar()
  }

  return { disponivel, instalado, instalar }
}
