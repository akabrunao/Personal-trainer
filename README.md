# Personal-trainer

App pessoal de treino (PWA): ficha A/B/A de até 45 minutos, registro de séries, vídeos, progressão de carga, desbloqueio de exercícios, gamificação e acompanhamento de peso e gordura.

Os dados ficam só no aparelho. Faça backup pela tela Perfil.

## Rodar

```
npm install
npm run dev       # no computador
npm run celular   # abre para o celular na mesma rede
npm test
npm run build     # gera a pasta dist/
```

## Publicação

Cada push na `main` testa, gera e publica o app no GitHub Pages (`.github/workflows/publicar.yml`).

## Onde mexer

| O quê | Arquivo |
| --- | --- |
| Ficha inicial e fila de desbloqueio | `src/data/ficha.ts`, `src/data/desbloqueio.ts` |
| Vídeos e dicas | `src/data/conteudo.ts` |
| XP, medalhas e frases | `src/data/jogo.ts` |
| Plano e design | `docs/PLANO.md`, `docs/DESIGN.md` |
