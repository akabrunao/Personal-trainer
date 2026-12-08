const abas = [
  { rota: '', nome: 'Hoje' },
  { rota: '#progresso', nome: 'Progresso' },
  { rota: '#biblioteca', nome: 'Biblioteca' },
  { rota: '#perfil', nome: 'Perfil' },
]

export const NavInferior = ({ ativa }: { ativa: string }) => (
  <nav className="sticky bottom-0 z-10 grid grid-cols-4 bg-superficie pb-[env(safe-area-inset-bottom)]">
    {abas.map((a) => (
      <a
        key={a.nome}
        href={a.rota || '#'}
        aria-current={a.rota === ativa ? 'page' : undefined}
        className={`grid min-h-16 place-items-center border-t-[3px] text-sm ${a.rota === ativa ? 'border-texto font-semibold' : 'border-transparent text-apagado'}`}
      >
        {a.nome}
      </a>
    ))}
  </nav>
)
