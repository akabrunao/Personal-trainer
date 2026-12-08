import { describe, expect, it } from 'vitest'
import { dia } from './liberacao'
import { LIMITES, diasParaMedir, lerNumero, type Medida } from './medidas'

const data = (d: number) => new Date(2027, 0, d, 8).getTime()
const medida = (d: number): Medida => ({ dia: dia(data(d)), data: data(d), peso: 70 })

describe('medidas do corpo', () => {
  it('pede a primeira e depois a cada 2 semanas', () => {
    expect(diasParaMedir([], data(1))).toBe(0)
    expect(diasParaMedir([medida(1)], data(1))).toBe(14)
    expect(diasParaMedir([medida(1)], data(14))).toBe(1)
    expect(diasParaMedir([medida(1)], data(15))).toBe(0)
    expect(diasParaMedir([medida(10), medida(1)], data(15))).toBe(9)
  })

  it('aceita vírgula e recusa valores absurdos', () => {
    expect(lerNumero('72,45', LIMITES.peso)).toBe(72.5)
    expect(lerNumero('18.2', LIMITES.gordura)).toBe(18.2)
    for (const ruim of ['', 'abc', '7', '720']) expect(lerNumero(ruim, LIMITES.peso)).toBeNull()
  })
})
