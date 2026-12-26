# Status Hub (`angular-status-hub`)

Painel **unificado de status de infraestrutura cloud e dev** feito em **Angular 22**, com interface em português e dados das APIs públicas Statuspage do [GitHub](https://www.githubstatus.com/), da [Cloudflare](https://www.cloudflarestatus.com/) e do [npm](https://status.npmjs.org/). Veja o status geral, os componentes de cada provedor, incidentes ativos e manutenções programadas, com filtro por provedor e atualização manual ou automática.

![Captura de tela do Status Hub com o status de GitHub, Cloudflare e npm](docs/screenshot.png)

## Funcionalidades

- **Visão geral** com o pior status entre os provedores, horário da última atualização e indicadores de incidentes ativos, componentes com problema e provedores monitorados.
- **Cartão por provedor** com status geral traduzido, barra de componentes operacionais, lista de componentes ordenada pelos mais afetados e grupos de componentes (ex.: regiões da Cloudflare).
- **Incidentes ativos** de todos os provedores, com status, impacto, tempo relativo e linha do tempo de atualizações expansível.
- **Manutenções programadas**, quando existirem.
- **Filtro por provedor** (Todos, GitHub, Cloudflare, npm) e opção *Somente componentes com problema*.
- **Atualização manual** e **automática a cada 60 segundos**, com preferência salva no `localStorage`.
- **Resiliência**: a falha de um provedor não derruba os demais; se todos falharem, aparece o erro geral com *Tentar novamente*.
- **Estados de interface**: carregamento, erro por provedor, erro geral e nenhum incidente ativo.
- **Tema escuro**, responsivo e acessível (`aria-pressed`, `aria-expanded`, `aria-live`).

## APIs públicas consumidas (sem chave de API)

- `GET https://www.githubstatus.com/api/v2/summary.json`
- `GET https://www.cloudflarestatus.com/api/v2/summary.json`
- `GET https://status.npmjs.org/api/v2/summary.json`

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rota com lazy loading)
- **TypeScript** em modo estrito e **SCSS**
- **HttpClient** (`provideHttpClient()`) com `forkJoin` e `catchError` por provedor
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── data/                 # Definição dos provedores monitorados
├── models/               # Tipos de provedores, componentes e incidentes
├── pages/status-page/    # Painel principal
├── services/             # StatusService (consultas paralelas)
├── testing/              # Fixtures usadas nos testes
└── utils/                # Mapeamento, severidade, status geral e formatação de tempo
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
