export interface Conteudo {
  /** ID no YouTube. Preferência: Laércio Refundini e Leandro Twin, uns 2 minutos. Outro canal só quando eles não têm o exercício. Dá para trocar pelo app, na Biblioteca. */
  video: string
  /** Segundo em que começa o trecho deste exercício, em vídeos com várias variações. */
  inicio?: number
  dicas: string[]
}

export const conteudo: Record<string, Conteudo> = {
  'supino-maquina': {
    video: 'bKSvckCwvh4',
    dicas: ["Ajuste o banco para as pegas na linha do peito.", "Escápulas para trás, encostadas no apoio.", "Empurre sem travar os cotovelos.", "Volte devagar."],
  },
  'puxada-alta': {
    video: 'Hu3TbPgEGDo',
    dicas: ["Peito aberto, tronco levemente inclinado.", "Puxe com os cotovelos, em direção às costelas.", "A barra desce pela frente, até perto do queixo.", "Suba controlando."],
  },
  'remada': {
    video: 'QyvIEdEHzHc',
    dicas: ["Coluna reta do começo ao fim.", "Cotovelos próximos ao corpo.", "Junte as escápulas no final.", "Não balance o tronco."],
  },
  'elevacao-lateral': {
    video: 'IwWvZ0rlNXs',
    dicas: ["Cotovelos levemente dobrados.", "Suba até a altura dos ombros.", "Não encolha os ombros.", "Use um peso que não exija impulso."],
  },
  'leg-press': {
    video: 'FeZ8D00iK5E',
    dicas: ["Pés na largura dos ombros.", "Lombar sempre encostada no banco.", "Joelhos na direção dos pés.", "Não trave os joelhos em cima."],
  },
  'cadeira-extensora': {
    video: 'el3oHblB5DM',
    dicas: ["Joelhos alinhados ao eixo da máquina.", "Rolo logo acima dos pés.", "Estenda sem dar tranco.", "Desça devagar."],
  },
  'mesa-flexora': {
    video: '2-ULaRrQa7c',
    dicas: ["Joelhos alinhados ao eixo da máquina.", "Quadril colado no banco.", "Puxe o rolo em direção aos glúteos.", "Volte devagar."],
  },
  'cadeira-abdutora': {
    video: 'e2gmqTG1OgQ',
    dicas: ["Costas apoiadas.", "Abra empurrando com os joelhos.", "Segure um instante aberto.", "Feche sem bater as placas."],
  },
  'cadeira-adutora': {
    video: 'Wf602gn_9zU',
    dicas: ["Comece numa abertura confortável.", "Costas apoiadas.", "Feche devagar, sem impulso.", "Controle a volta."],
  },
  'rosca-direta-halteres': {
    video: 'Q8TqfD8E7BU',
    inicio: 77,
    dicas: ["Cotovelos parados ao lado do corpo.", "Não balance o tronco.", "Punhos firmes.", "Desça até quase esticar os braços."],
  },
  'triceps-polia': {
    video: 're-ILvqD1RE',
    dicas: ["Cotovelos colados ao corpo.", "Mova só o antebraço.", "Estenda por completo, sem tranco.", "Tronco firme."],
  },
  'peck-deck': {
    video: 'FzCnfD0gOXo',
    dicas: ["Pegas na altura do peito.", "Escápulas para trás.", "Cotovelos levemente dobrados.", "Abra só até onde o ombro ficar confortável."],
  },
  'desenvolvimento-maquina': {
    video: 'EuQAfhXBEvs',
    inicio: 88,
    dicas: ["Ajuste o banco: pegas na altura dos ombros.", "Lombar encostada.", "Empurre sem travar os cotovelos.", "Desça com controle."],
  },
  'panturrilha-em-pe': {
    video: '824pMjvGXgc',
    dicas: ["Ponta dos pés na plataforma.", "Desça o calcanhar até alongar.", "Suba o máximo e segure um instante.", "Não quique."],
  },
  'abdominal-maquina': {
    video: '6OLytvURnM0',
    dicas: ["Enrole o tronco, aproximando costelas e quadril.", "Não puxe com os braços.", "Solte o ar ao descer.", "Volte devagar."],
  },
  'supino-inclinado-halteres': {
    video: 'WP1VLAt8hbM',
    dicas: ["Banco entre 30 e 45 graus.", "Escápulas para trás, pés no chão.", "Punhos retos sobre os cotovelos.", "Desça até a altura do peito."],
  },
  'remada-unilateral': {
    video: 'm4h4jT9patY',
    dicas: ["Apoie joelho e mão no banco.", "Coluna reta.", "Puxe o halter em direção ao quadril.", "Não gire o tronco."],
  },
  'agachamento-goblet': {
    video: 'ge1vdJRP0UA',
    dicas: ["Segure o halter junto ao peito.", "Calcanhares no chão.", "Joelhos na direção dos pés.", "Desça até onde a coluna ficar reta."],
  },
  'stiff-halteres': {
    video: 'b5f-gnHBRvY',
    dicas: ["Joelhos levemente dobrados.", "Leve o quadril para trás.", "Halteres rente às pernas.", "Coluna reta; desça até sentir o posterior."],
  },
}
