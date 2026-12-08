const cores = ['var(--color-vermelho)', 'var(--color-azul)', 'var(--color-amarelo)', 'var(--color-verde)']

/** Cai uma vez e some. Fica escondido para quem reduz animações. */
export const Confete = () => (
  <div aria-hidden className="confete pointer-events-none fixed inset-0 z-20 overflow-hidden">
    {Array.from({ length: 40 }, (_, i) => (
      <i
        key={i}
        style={{
          left: `${(i * 37) % 100}%`,
          background: cores[i % cores.length],
          animationDelay: `${(i % 10) * 90}ms`,
          animationDuration: `${1600 + (i % 7) * 200}ms`,
        }}
      />
    ))}
  </div>
)
