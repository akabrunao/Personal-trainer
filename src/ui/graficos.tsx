import { useState } from 'react'
import { kg } from './componentes'

export const dataCurta = (ms: number) => new Date(ms).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })

const L = 320
const A = 140
const margem = { esquerda: 40, direita: 10, cima: 10, baixo: 8 }
const largura = L - margem.esquerda - margem.direita
const altura = A - margem.cima - margem.baixo

const Grade = ({ y, rotulo }: { y: number; rotulo: string }) => (
  <>
    <line x1={margem.esquerda} x2={L - margem.direita} y1={y} y2={y} className="stroke-linha" />
    <text x={margem.esquerda - 6} y={y + 4} textAnchor="end" className="fill-apagado text-[12px]">
      {rotulo}
    </text>
  </>
)

/** Valor do ponto tocado, no lugar do "passar o mouse". */
const Leitura = ({ valor, detalhe }: { valor: string; detalhe: string }) => (
  <p className="flex items-baseline gap-2" aria-live="polite">
    <span className="font-titulo text-[28px] leading-none font-bold">{valor}</span>
    <span className="text-sm text-apagado">{detalhe}</span>
  </p>
)

/** Área de toque da coluna inteira, bem maior que o ponto ou a barra. */
const Toque = ({ x, w, rotulo, aoTocar }: { x: number; w: number; rotulo: string; aoTocar: () => void }) => (
  <rect
    x={x}
    y={0}
    width={w}
    height={A}
    fill="transparent"
    role="button"
    tabIndex={0}
    aria-label={rotulo}
    onClick={aoTocar}
    onFocus={aoTocar}
    onPointerEnter={aoTocar}
  />
)

interface Ponto {
  data: number
  valor: number
  nota?: string
}

export function Linha({ pontos, unidade, rotulo }: { pontos: Ponto[]; unidade: string; rotulo: string }) {
  const [tocado, setTocado] = useState<number>()
  // Um ponto apagado não pode deixar o toque apontando para fora da lista.
  const i = Math.min(tocado ?? pontos.length - 1, pontos.length - 1)
  const valores = pontos.map((p) => p.valor)
  const min = Math.min(...valores)
  const max = Math.max(...valores)
  const folga = max === min ? 1 : 0
  const passo = pontos.length > 1 ? largura / (pontos.length - 1) : 0
  const x = (n: number) => margem.esquerda + (pontos.length > 1 ? n * passo : largura / 2)
  const y = (v: number) => margem.cima + altura - ((v - min + folga) / (max - min + 2 * folga)) * altura

  return (
    <>
      <Leitura valor={`${kg(pontos[i].valor)}${unidade}`} detalhe={[pontos[i].nota, `em ${dataCurta(pontos[i].data)}`].filter(Boolean).join(', ')} />
      <svg viewBox={`0 0 ${L} ${A}`} className="mt-2 block w-full" role="group" aria-label={rotulo}>
        <Grade y={y(max)} rotulo={kg(max)} />
        {max !== min && <Grade y={y(min)} rotulo={kg(min)} />}
        <polyline points={pontos.map((p, n) => `${x(n)},${y(p.valor)}`).join(' ')} fill="none" strokeWidth="2" className="stroke-texto" />
        {pontos.map((p, n) => (
          <circle key={p.data} cx={x(n)} cy={y(p.valor)} r={n === i ? 6 : 4} strokeWidth="2" className="fill-texto stroke-superficie" />
        ))}
        {pontos.map((p, n) => (
          <Toque
            key={p.data}
            x={x(n) - (passo || largura) / 2}
            w={passo || largura}
            rotulo={`${dataCurta(p.data)}: ${kg(p.valor)}${unidade}`}
            aoTocar={() => setTocado(n)}
          />
        ))}
      </svg>
      <div className="flex justify-between pl-10 text-sm text-apagado">
        <span>{dataCurta(pontos[0].data)}</span>
        {pontos.length > 1 && <span>{dataCurta(pontos.at(-1)!.data)}</span>}
      </div>
    </>
  )
}

const toneladas = (v: number) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} t` : `${kg(v)} kg`)

export function Barras({ semanas }: { semanas: { inicio: number; kg: number }[] }) {
  const [tocada, setTocada] = useState<number>()
  const i = tocada ?? semanas.length - 1
  const max = Math.max(1, ...semanas.map((s) => s.kg))
  const coluna = largura / semanas.length
  const base = margem.cima + altura

  return (
    <>
      <Leitura
        valor={toneladas(semanas[i].kg)}
        detalhe={i === semanas.length - 1 ? 'nesta semana, até agora' : `na semana de ${dataCurta(semanas[i].inicio)}`}
      />
      <svg viewBox={`0 0 ${L} ${A}`} className="mt-2 block w-full" role="group" aria-label="Volume por semana">
        <Grade y={margem.cima} rotulo={toneladas(max)} />
        <Grade y={base} rotulo="0" />
        {semanas.map((s, n) => {
          const h = (s.kg / max) * altura
          const x = margem.esquerda + n * coluna + 2
          const w = coluna - 4
          const r = Math.min(4, h)
          return (
            <path
              key={s.inicio}
              d={`M${x} ${base}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`}
              className={n === i ? 'fill-texto' : 'fill-apagado'}
            />
          )
        })}
        {semanas.map((s, n) => (
          <Toque
            key={s.inicio}
            x={margem.esquerda + n * coluna}
            w={coluna}
            rotulo={`Semana de ${dataCurta(s.inicio)}: ${toneladas(s.kg)}`}
            aoTocar={() => setTocada(n)}
          />
        ))}
      </svg>
      <div className="flex justify-between pl-10 text-sm text-apagado">
        <span>{dataCurta(semanas[0].inicio)}</span>
        <span>{dataCurta(semanas.at(-1)!.inicio)}</span>
      </div>
    </>
  )
}

export function Calendario({ dias }: { dias: { data: number; treinou: boolean; futuro: boolean }[] }) {
  const [tocado, setTocado] = useState<number>()
  const total = dias.filter((d) => d.treinou).length
  const d = tocado === undefined ? undefined : dias[tocado]

  return (
    <>
      <Leitura
        valor={d ? dataCurta(d.data) : `${total} ${total === 1 ? 'treino' : 'treinos'}`}
        detalhe={d ? (d.treinou ? 'treinou' : 'descanso') : `em ${dias.length / 7} semanas`}
      />
      <div className="mt-2 flex gap-2">
        <div className="grid grid-rows-7 gap-1 text-xs text-apagado" aria-hidden>
          {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((letra, i) => (
            <span key={i} className="grid place-items-center">
              {letra}
            </span>
          ))}
        </div>
        <div className="grid flex-1 grid-flow-col grid-cols-12 grid-rows-7 gap-1">
          {dias.map((x, i) => (
            <button
              key={x.data}
              type="button"
              disabled={x.futuro}
              onClick={() => setTocado(i)}
              aria-label={`${dataCurta(x.data)}: ${x.treinou ? 'treinou' : 'descanso'}`}
              className={`aspect-square rounded ${x.treinou ? 'bg-texto' : 'bg-linha'}`}
            />
          ))}
        </div>
      </div>
    </>
  )
}
