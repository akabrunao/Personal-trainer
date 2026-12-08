export const META_SEMANAL = 3
export const MAX_ESCUDOS = 2

export const XP = { serie: 5, treinoCompleto: 40, recorde: 20, frase: 10 }

/** XP para ir do nível n ao n + 1. */
export const custoDoNivel = (n: number) => 100 + 100 * n

export const titulos = [
  { nivel: 1, nome: 'Novato' },
  { nivel: 3, nome: 'Frango em evolução' },
  { nivel: 5, nome: 'Frequentador' },
  { nivel: 7, nome: 'Maromba em formação' },
  { nivel: 10, nome: 'Casca-grossa' },
  { nivel: 13, nome: 'Monstro' },
]

export const medalhasRaras = [
  { id: 'anilha-de-ouro', nome: 'Anilha de ouro' },
  { id: 'halter-de-prata', nome: 'Halter de prata' },
  { id: 'toalha-lendaria', nome: 'Toalha lendária' },
  { id: 'garrafa-sagrada', nome: 'Garrafa sagrada' },
  { id: 'magnesio-mistico', nome: 'Magnésio místico' },
]

export const frases = [
  'Treino feito vale mais que treino perfeito.',
  'Você apareceu. Essa é a parte difícil.',
  'O eu de daqui a três meses agradece.',
  'Carga se constrói uma anilha de cada vez.',
  'Descanse bem: é aí que o músculo cresce.',
  'Constância ganha de intensidade.',
]
