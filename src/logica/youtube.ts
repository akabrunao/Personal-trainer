/** Aceita os formatos de link que o YouTube usa ao compartilhar. Devolve o ID ou null. */
export function idDoYoutube(link: string): string | null {
  try {
    const url = new URL(link.trim())
    const host = url.hostname.replace(/^(www|m)\./, '')
    let id: string | null | undefined
    if (host === 'youtu.be') id = url.pathname.split('/')[1]
    else if (host === 'youtube.com') {
      const [, tipo, valor] = url.pathname.split('/')
      id = tipo === 'watch' ? url.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(tipo) ? valor : null
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}
