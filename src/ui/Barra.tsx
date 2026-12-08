import { META_SEMANAL } from '../data/jogo'

/** Uma anilha de cada lado por treino feito na semana, das maiores para as menores. */
const anilhas = [
  { x: 66, y: 6, largura: 18, altura: 68, cor: 'var(--color-vermelho)' },
  { x: 46, y: 11, largura: 16, altura: 58, cor: 'var(--color-azul)' },
  { x: 29, y: 17, largura: 15, altura: 46, cor: 'var(--color-amarelo)' },
]

export function Barra({ feitos }: { feitos: number }) {
  return (
    <svg className="mt-1 block h-12 w-full" viewBox="0 0 300 80" role="img" aria-label={`Barra com ${Math.min(feitos, META_SEMANAL)} de ${META_SEMANAL} anilhas`}>
      <rect x="0" y="36" width="300" height="8" rx="4" className="fill-apagado" />
      <rect x="86" y="26" width="10" height="28" rx="3" className="fill-apagado" />
      <rect x="204" y="26" width="10" height="28" rx="3" className="fill-apagado" />
      {anilhas.map((a, i) =>
        [a.x, 300 - a.x - a.largura].map((x) => (
          <rect
            key={x}
            x={x}
            y={a.y}
            width={a.largura}
            height={a.altura}
            rx="5"
            {...(i < feitos ? { fill: a.cor, className: 'anilha' } : { fill: 'none', stroke: '#4a5666', strokeWidth: 2, strokeDasharray: '4 4' })}
          />
        )),
      )}
    </svg>
  )
}
