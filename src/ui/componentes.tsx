import type { ButtonHTMLAttributes } from 'react'

export const Botao = ({ className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    className={`min-h-16 w-full shrink-0 rounded-2xl bg-texto font-titulo text-2xl font-bold text-fundo ${className}`}
    {...props}
  />
)

export const BotaoDiscreto = ({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" className={`min-h-12 rounded-2xl bg-linha px-4 font-semibold ${className}`} {...props} />
)

export const Titulo = ({ children }: { children: string }) => (
  <h1 className="font-titulo text-[40px] leading-none font-bold">{children}</h1>
)

export const faixa = (p: { series: number; repsMin: number; repsMax: number }) =>
  `${p.series} × ${p.repsMin}–${p.repsMax}`

export const kg = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
