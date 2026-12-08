import { describe, expect, it } from 'vitest'
import { conteudo } from '../data/conteudo'
import { exercicios } from '../data/exercicios'
import { idDoYoutube } from './youtube'

describe('links do YouTube', () => {
  it.each([
    'https://www.youtube.com/watch?v=bKSvckCwvh4&t=10s',
    'https://m.youtube.com/watch?v=bKSvckCwvh4',
    'https://youtu.be/bKSvckCwvh4?si=abc',
    ' https://youtube.com/shorts/bKSvckCwvh4 ',
  ])('lê %s', (link) => expect(idDoYoutube(link)).toBe('bKSvckCwvh4'))

  it.each(['', 'supino', 'https://vimeo.com/123', 'https://youtube.com/watch?v=curto', 'https://youtube.com/@canal'])(
    'recusa "%s"',
    (link) => expect(idDoYoutube(link)).toBeNull(),
  )
})

describe('conteúdo', () => {
  it('todo exercício tem vídeo e de 3 a 4 dicas', () => {
    for (const e of exercicios) {
      const c = conteudo[e.id]
      expect(c?.video, e.id).toMatch(/^[\w-]{11}$/)
      expect(c.dicas.length, e.id).toBeGreaterThanOrEqual(3)
      expect(c.dicas.length, e.id).toBeLessThanOrEqual(4)
    }
  })
})
