/** Navegação por hash, para o botão "voltar" do celular funcionar. */
export function ir(rota: string, substituir = false) {
  if (substituir) {
    history.replaceState(null, '', rota || location.pathname)
    dispatchEvent(new HashChangeEvent('hashchange'))
  } else location.hash = rota
}
