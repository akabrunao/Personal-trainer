# Personal Trainer

Um app de academia gamificado que fiz para ser o meu personal: diz o que treinar, quanto de carga usar, mostra como executar e me dá motivos para voltar.

**[Abrir o app](https://akabrunao.github.io/Personal-trainer/)** (feito para celular; dá para instalar na tela inicial)

> **Este é um projeto pessoal.** A ficha, os exercícios, os vídeos e as metas foram montados para o meu momento: iniciante, 3 treinos de 45 minutos por semana, com ênfase em superiores. Funciona para mim. Se você abrir o link, vai receber a minha ficha, e ela não substitui a orientação de um profissional.

## Telas

| Hoje | Durante o treino | Fim do treino |
| :---: | :---: | :---: |
| <img src="docs/screenshots/hoje.png" width="240" alt="Tela Hoje com a barra de anilhas da semana, o nível e a ficha do dia"> | <img src="docs/screenshots/execucao.png" width="240" alt="Registro de série com dicas de execução e carga sugerida"> | <img src="docs/screenshots/fim.png" width="240" alt="Resumo do treino com recordes, XP e a recompensa do baú"> |
| **Exercício desbloqueado** | **Progresso** | **Perfil** |
| <img src="docs/screenshots/desbloqueio.png" width="240" alt="Aviso de novo exercício e o que mudou na ficha"> | <img src="docs/screenshots/progresso.png" width="240" alt="Gráficos de carga por exercício e volume semanal"> | <img src="docs/screenshots/perfil.png" width="240" alt="Missões da semana, escudos de sequência e conquistas"> |

<sub>Os números das imagens são dados de exemplo.</sub>

## O que ele faz hoje

**Treino**
- Ficha A/B/A com o treino da vez já selecionado.
- Registro de carga e repetições com botões grandes e cronômetro de descanso automático.
- Troca de ordem quando o aparelho está ocupado.
- Dicas de execução e vídeo de cada exercício, para rever durante o descanso.

**Personal**
- Sugere quando subir ou reduzir a carga (dupla progressão).
- Libera um exercício novo a cada 2 semanas, se eu tiver treinado o suficiente.
- Reequilibra a ficha sozinho para o treino não passar de 45 minutos.
- Tira da ficha o que usa uma articulação marcada como dolorida.

**Motivação**
- XP, níveis, missões semanais e uma barra que ganha uma anilha a cada treino.
- Baú com recompensa sorteada e confete ao bater um recorde.
- Não premia exagero: treino além da meta da semana não dá XP.

**Acompanhamento**
- Carga por exercício, volume semanal, calendário de frequência e recordes.
- Peso e gordura corporal, pedidos a cada 2 semanas.
- Backup em arquivo.

## Como funciona por dentro

React, TypeScript, Vite e Tailwind, como PWA. Não há servidor nem login: os dados ficam no próprio aparelho (IndexedDB, com Dexie).

- As regras de treino e de jogo são funções puras em `src/logica/`, com testes (Vitest).
- A ficha não é salva: é recalculada a partir da inicial e dos exercícios desbloqueados. XP, nível e sequência também saem do histórico de treinos.
- Cada treino guarda uma cópia da ficha do dia, para o histórico não mudar quando ela muda.
- Cada push na `main` testa, gera e publica no GitHub Pages.

## Como foi construído

Comecei por um [plano](docs/PLANO.md) e um [design system](docs/DESIGN.md), e desenvolvi com o [Claude Code](https://claude.com/claude-code), uma fase por vez: eu decidia o que o app deveria fazer, testava no celular e pedia ajustes antes de seguir.

## Limitações

- Um perfil por aparelho, com uma ficha só.
- Sem sincronização: trocar de celular exige exportar e importar o backup.
- Os 45 minutos são uma estimativa, ainda não calibrada com treinos reais.
- Os vídeos são do YouTube, pertencem aos seus canais e precisam de internet.

## Rodar localmente

```
npm install
npm run dev       # no computador
npm run celular   # abre para o celular na mesma rede
npm test
npm run build     # gera a pasta dist/
```

| Para mudar | Arquivo |
| --- | --- |
| Ficha inicial e fila de desbloqueio | `src/data/ficha.ts`, `src/data/desbloqueio.ts` |
| Vídeos e dicas | `src/data/conteudo.ts` |
| XP, medalhas e frases | `src/data/jogo.ts` |
