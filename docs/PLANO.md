# Plano: App de Academia Gamificado

Dec 8, 2026 · @Bruno

## Visão geral

O app será um PWA (app web instalável no celular) construído com o Claude Code, funcionando como um personal virtual gamificado para um iniciante. Ele mostra a ficha de treino, ensina a execução com vídeo e dicas, registra cargas, sugere progressão, desbloqueia um exercício novo a cada 2 semanas e motiva com recompensas no estilo do Duolingo.

O PWA é o melhor equilíbrio entre esforço e resultado: dispensa loja de apps, roda em qualquer navegador e é instalado direto na tela inicial.

## Decisões de arquitetura

| Tema | Escolha | Motivo |
| --- | --- | --- |
| Plataforma | React + Vite + Tailwind, PWA (vite-plugin-pwa) | Instalável na tela inicial; o sinal na academia é bom, então offline não é requisito, só cache básico para abrir rápido |
| Dados | Locais no celular (IndexedDB via Dexie), com exportar/importar backup em JSON | Sem servidor nem login; Supabase fica para uma melhoria futura, se quiser sincronizar ou ter backup automático |
| Hospedagem | GitHub Pages | Gratuito, deploy a cada push na `main` |
| Desenvolvimento | Claude Code, uma fase por vez | Ver a seção "Execução no Claude Code" |

## Skills de design

Duas skills serão usadas juntas: a UI/UX Pro Max define o design system (cores, tipografia, espaçamento) e a frontend-design cuida da execução visual.

| Skill | Papel | Instalação |
| --- | --- | --- |
| [frontend-design](https://claudemarketplaces.com/skills/anthropics/skills/frontend-design) (oficial da Anthropic) | Interfaces de nível de produção, com direção de design intencional, fugindo da estética genérica de IA | `npx -y skills add anthropics/skills --skill frontend-design` |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (comunidade) | Analisa o projeto e gera um design system completo; é a skill de design mais popular da comunidade | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill@ui-ux-pro-max` |

Skills de terceiros são código de terceiros: ler o SKILL.md antes de instalar as que não são oficiais.

### Direção visual

- Tema escuro: a academia é clara e barulhenta, e a tela escura poupa bateria.
- Botões grandes, para usar com a mão suada.
- Carga e repetições em fonte grande.
- Cores vivas reservadas aos momentos de recompensa.

## Conteúdo: exercícios, vídeos e notas

A base de exercícios vem de um dataset aberto, os vídeos são links do YouTube escolhidos para cada exercício e as dicas de execução ficam visíveis durante a série.

| Fonte | O que oferece | Observação |
| --- | --- | --- |
| [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) | Mais de 800 exercícios em JSON, com imagens, em domínio público | Base principal |
| [Banco open source em pt-br](https://trendshift.io/repositories/278152) | Mais de 800 exercícios detalhados em português | Avaliar como alternativa |
| [ExerciseDB](https://github.com/exercisedb/exercisedb-api) | Vídeos, imagens, GIFs, dicas de execução e músculos trabalhados | Conferir a licença antes de usar |
| YouTube (embed) | O vídeo de que você mais gostar para cada exercício | O mais simples para um app só seu |

- **Notas de execução:** de 3 a 4 dicas curtas por exercício ("escápulas para trás", "não trave o joelho").
- **Supervisão:** revisar a execução com um professor da academia nas primeiras semanas. O app complementa essa orientação, não a substitui.

## Lógica do personal

O app segue regras simples e previsíveis: começa com exercícios conhecidos, sobe a carga por dupla progressão e libera um exercício novo a cada 2 semanas, desde que a frequência tenha sido cumprida.

- **Ficha inicial:** de 6 a 8 exercícios que você já sabe fazer, divididos em treino A/B (Full Body, ideal para iniciante).
- **Progressão de carga (dupla progressão):** cada exercício tem uma faixa de repetições, por exemplo de 8 a 12. Ao completar o topo da faixa em todas as séries, o app sugere +2,5 kg no treino seguinte. Após duas falhas seguidas, sugere manter ou reduzir a carga.
- **Novo exercício a cada 2 semanas:** sai de uma lista ordenada por dificuldade e grupo muscular e só é liberado se você fez pelo menos 4 treinos no período. Aparece como evento especial ("Novo exercício desbloqueado!"), com vídeo e notas.
- **Ficha que se equilibra:** o exercício novo entra no treino e, se passar de 45 minutos (com aquecimento), o app abre espaço nesta ordem: tira um complementar que já é feito no outro treino; reduz de 3 para 2 séries; tira o de menor prioridade cujo músculo continua treinado na semana. O novo e o anterior a ele nunca são mexidos. Quem sai continua na Biblioteca.
- **O que conta como treino:** encerrado com pelo menos metade das séries.
- **Restrições:** campo para registrar dores ou limitações, para que o app nunca recomende exercícios incompatíveis.
- **Peso e gordura corporal:** o app pede os números da balança de bioimpedância a cada 2 semanas (aba Progresso, "Corpo"). Não valem XP, para a balança não virar jogo.
- **Vídeos:** preferência por Laércio Refundini e Leandro Twin, com uns 2 minutos; outro canal só quando eles não têm o exercício, e depois de avaliar o conteúdo.
- **Limitações na prática:** marcadas no Perfil; todo exercício que usa a articulação sai da ficha e do desbloqueio até ser desmarcada.
- **Opcional (fase avançada):** análise semanal em texto gerada pela API do Claude, por exemplo apontando um exercício estagnado.

## Telas

O app tem 6 telas, pensadas para uso com uma mão durante o treino.

1. **Hoje:** o treino do dia, o streak da semana e o nível.
2. **Execução do exercício:** vídeo, dicas, carga sugerida, botões +/− grandes para carga e repetições, e cronômetro de descanso automático. Se o aparelho estiver ocupado, "Trocar ordem" permite escolher qual exercício pendente fazer agora.
3. **Fim do treino:** resumo, XP ganho e o baú.
4. **Progresso:** gráfico de carga por exercício, volume semanal, frequência (calendário estilo GitHub) e recordes.
5. **Biblioteca:** exercícios liberados e os próximos, que aparecem bloqueados.
6. **Perfil:** conquistas, nível, restrições e backup.

## Gamificação com reforço intermitente

A gamificação combina recompensas fixas (XP, níveis) com recompensas sorteadas (baú pós-treino) e recompensa a consistência, nunca o excesso de treino.

O que funciona no Duolingo, segundo as análises consultadas:

- Recompensas imprevisíveis (reforço intermitente) criam hábitos mais fortes e duradouros que as previsíveis ([UX Collective](https://uxdesign.cc/duolingos-small-ui-switch-that-changes-everything-fae257203633)).
- Animações e comemoração quando o streak cresce, além de missões e eventos por tempo limitado ([PocketGamer.biz](https://www.pocketgamer.biz/news/82303/how-duolingo-has-gamified-learning/)).
- Os "amuletos de fim de semana", que protegem o streak, aumentaram o retorno dos usuários e reduziram a perda de sequências ([UX Magazine](https://uxmag.com/?p=20707)).

### Mecânicas do app

| Mecânica | Tipo de recompensa | Como funciona |
| --- | --- | --- |
| Streak semanal | Previsível | Meta de, por exemplo, 3 treinos por semana; dias de descanso nunca são punidos |
| XP | Previsível | Por série registrada e por treino completo |
| Baú pós-treino | Intermitente | Recompensa sorteada: XP em dobro, escudo de streak, medalha rara ou frase motivacional; às vezes, um baú lendário |
| Recorde pessoal (PR) | Intermitente | Animação e confete ao bater o recorde de carga, de forma naturalmente imprevisível |
| Níveis e títulos | Previsível | De "Novato" a "Frango em evolução" e além; o desbloqueio de exercício novo também vira recompensa |
| Missões semanais | Previsível | Por exemplo, "faça 3 treinos" ou "aumente a carga em 2 exercícios" |

O XP recompensa consistência e progresso, não volume: séries extras não dão pontos, para a gamificação não incentivar treino excessivo.

Regras implementadas (valores em `src/data/jogo.ts`):

- 5 XP por série, +40 por treino completo e +20 por recorde. Só o maior treino do dia pontua, e nada depois dos 3 treinos da semana.
- Baú em treino com pelo menos metade das séries: 40% frase (+10 XP), 30% XP em dobro, 15% escudo, 12% medalha rara, 3% lendário.
- Sequência conta semanas (segunda a domingo) com 3 treinos; um escudo protege uma semana incompleta, com no máximo 2 guardados.
- Recorde exige pelo menos o mínimo de repetições da faixa.

## Fases de construção

São 8 fases, de 10 a 13 sessões com o Claude no total. O app passa a ser usado de verdade a partir da fase 2, e o uso na academia orienta as fases seguintes.

| Fase | Entrega | Esforço |
| --- | --- | --- |
| 0 | Definir a ficha inicial, os dias por semana e a lista de desbloqueio | 1 conversa |
| 1 | Design system (UI/UX Pro Max) e mockups das 6 telas | 1–2 sessões |
| 2 | MVP: ficha, registro de séries e cronômetro, instalável no celular | 2–3 sessões |
| 3 | Vídeos, dicas e biblioteca | 1 sessão |
| 4 | Progressão de carga e desbloqueio a cada 2 semanas | 1–2 sessões |
| 5 | Gamificação: XP, streak, baú, PRs e missões | 2 sessões |
| 6 | Estatísticas e gráficos | 1 sessão |
| 7 | Acabamento: animações, backup e instalação na tela inicial | 1 sessão |

### Para começar a fase 0

- [x] Listar os exercícios que já sei fazer: leg press, cadeira extensora, mesa flexora, abdutora, adutora, supino na máquina, puxada alta, remada e elevação lateral
- [x] Definir quantos dias por semana vou treinar: 3, em A/B/A (A com ênfase em superiores, B em pernas), no lugar do Full Body A/B alternado
- [x] Definir a duração de cada treino: 45 minutos

A ficha e a lista de desbloqueio estão em `src/data/`. O app segue o ciclo A, B, A pela ordem dos treinos feitos, então faltar um dia não pula o B; dá para escolher o outro na tela Hoje.

## Execução no Claude Code

O plano é executado fase a fase no Claude Code, com este documento salvo no repositório como referência e um commit ao fim de cada fase.

### Preparação do repositório

1. Criar o repositório e abrir o Claude Code na pasta.
2. Exportar este doc em Markdown e salvar como `docs/PLANO.md`.
3. Instalar as skills de design (seção "Skills de design").
4. Criar o `CLAUDE.md` na raiz com o contexto fixo do projeto (modelo abaixo).

```markdown
# App de Academia

PWA pessoal de treino para iniciante. Plano completo em docs/PLANO.md.

## Stack
- React + Vite + TypeScript + Tailwind
- vite-plugin-pwa (instalável; offline não é requisito)
- Dados locais com Dexie (IndexedDB) + exportar/importar JSON
- Sem backend por enquanto (Supabase é melhoria futura)

## Regras
- Mobile first, tema escuro, botões grandes (uso com uma mão na academia)
- Usar as skills ui-ux-pro-max e frontend-design em qualquer trabalho de UI
- Toda a interface em português do Brasil
- Uma fase do plano por vez; parar e mostrar o resultado ao fim de cada fase
```

### Ritmo de cada fase

1. Pedir: "Leia docs/PLANO.md e planeje a fase N" (em modo de planejamento).
2. Revisar o plano proposto e aprovar.
3. Testar no celular (o Vite exibe um endereço na rede local; depois, o deploy na Vercel).
4. Fazer commit e, se algo mudou de rumo, atualizar o `docs/PLANO.md`.

### Primeiro pedido sugerido

> Leia docs/PLANO.md. Antes de codar, rode a fase 0 comigo: me pergunte quais exercícios sei fazer, quantos dias treino por semana e quanto tempo dura cada treino, e monte a ficha inicial e a lista de desbloqueio em src/data/.
