# NetGuard — Frontend (Angular 20)

Plataforma SaaS de **observabilidade preditiva** para provedores de internet de fibra óptica.

> Esta é a aplicação web (frontend). O backend ainda **não existe** — toda a aplicação roda com dados mockados.

![status](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)
![status](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![status](https://img.shields.io/badge/standalone-✓-10b981)
![status](https://img.shields.io/badge/signals-✓-7aa2ff)

## Como rodar

```bash
npm install
npm start
# http://localhost:4200
```

**Login**: qualquer e-mail e senha entram. Use `daniel.kramer@netguard.io` para entrar como Admin.

## O que está incluído

- **Dashboard** com KPIs, tendência global, distribuição por status, ranking de risco e inbox de alertas
- **Regiões** (lista + detalhe) com filtros, score, telemetria e recomendações preventivas
- **Alertas** com filtro por severidade
- **Equipamentos** (OLTs, switches, splitters...) com risco visual
- **Configurações** (tema light/dark, role simulada, perfil, usuários)
- **Tema** light/dark com persistência em localStorage
- **Roles**: Admin / Manager / Operator (a sidebar e o roteamento se adaptam)
- **Animações** suaves (fade, stagger, view-transitions na navegação)
- **Gráficos SVG** próprios (line, bar, donut) — sem dependências pesadas

## Arquitetura

```
src/app/
├── core/        services, guards, models (singletons / domínio)
├── shared/      componentes UI reutilizáveis
├── features/    auth, dashboard, regions, alerts, equipments, settings
├── layout/      shell autenticado (sidebar, topbar)
└── mock/        dados sintéticos
```

Todos os componentes são **standalone**, todo o roteamento é **lazy** e o estado local usa **signals**.

Veja [`CLAUDE.md`](./CLAUDE.md) para padrões, design tokens, regras de UX e roadmap de integração.

## Próximos passos (integração com backend .NET)

1. Criar `core/api/` com clients tipados por feature usando `HttpClient`.
2. Adicionar `HttpInterceptor` de auth (JWT) e tratamento global de erro.
3. Substituir cada `service.ts` em `core/services/` para chamar endpoints reais — a interface pública dos métodos está estável; os componentes não mudam.
4. Conectar SignalR/WebSocket para alertas em tempo real.
5. Adicionar testes (Vitest + Playwright).
