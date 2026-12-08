# Design system

Referência visual: `docs/mockups.html`.

## Ideia central
Durante o treino a tela é sóbria. Cor viva só aparece como recompensa, usando as cores das anilhas olímpicas. A sequência semanal é uma barra que ganha uma anilha a cada treino feito.

## Cores

| Token | Hex | Uso |
| --- | --- | --- |
| `fundo` | `#12161C` | Fundo das telas |
| `superficie` | `#1C222B` | Blocos e barra de navegação |
| `linha` | `#2E3744` | Divisórias e itens inativos |
| `texto` | `#F2F5F8` | Texto e botão principal (com texto `fundo`) |
| `apagado` | `#9AA6B5` | Texto secundário |
| `vermelho` | `#FF5A52` | Recompensa: 1º treino da semana |
| `azul` | `#4C94FF` | Recompensa: 2º treino |
| `amarelo` | `#FFC531` | Recompensa: 3º treino, XP e baú |
| `verde` | `#35D07F` | Recompensa: recorde pessoal |

Cor nunca é o único sinal: vem sempre com texto ou forma.

## Tipografia
- **Barlow Condensed** 600/700: títulos e números.
- **Barlow** 400/500/600: todo o resto.
- Escala: 14, 16, 20, 28, 40 e 96 px (carga).
- Números com `font-variant-numeric: tabular-nums`. Frases com inicial maiúscula, sem caixa alta.

## Espaço e forma
- Escala: 4, 8, 12, 16, 24, 32 px.
- Raio: 16 px em blocos e botões, 8 px em itens pequenos.
- Alvo de toque: mínimo 48 px; botões +/− com 72 px; ação principal com 64 px, na parte de baixo da tela.

## Movimento
- 150–250 ms em resposta a toque.
- Animação longa só nas recompensas (anilha entrando, baú, recorde).
- Respeitar `prefers-reduced-motion`.

## Trocar ordem
- Botão "Trocar ordem" na tela de execução abre a lista dos exercícios pendentes.
- Um toque escolhe o exercício; o que foi adiado volta a ser o próximo.
- Vale só para o treino do dia: a ficha não muda.
- Séries já registradas são mantidas.

## Navegação
Barra inferior com Hoje, Progresso, Biblioteca e Perfil. Execução e Fim do treino ocupam a tela toda, sem barra.
