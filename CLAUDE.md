# NetGuard — Frontend (Angular 20)

> Plataforma SaaS de **observabilidade preditiva** para provedores de internet.
> Esta é a interface web do produto, construída em Angular 20 com componentes standalone, signals e dados mockados.

---

## 1. Visão geral

O **NetGuard** monitora regiões atendidas por uma rede de fibra óptica, analisa telemetria (latência, perda de pacotes, desconexões), correlaciona com chamados em aberto e calcula um **risk score** preditivo para cada região. O frontend apresenta:

- Um **dashboard executivo** com KPIs, tendências e alertas.
- Uma **lista de regiões** filtrável com status visual (Stable / Warning / Critical).
- Uma **tela de detalhe** por região com métricas, equipamentos, histórico e recomendações preventivas.
- Um **inbox de alertas**, **catálogo de equipamentos** e **configurações** (tema, perfil, role simulada).

O backend ainda **não existe** nesta entrega — todos os dados são gerados em `src/app/mock/mock-data.ts` e servidos por services com `Observable.of(...)` + delay artificial, simulando latência de rede.

---

## 2. Stack

| Item | Versão |
|---|---|
| Angular | 20 |
| TypeScript | 5.6+ |
| Componentes | Standalone (sem NgModule) |
| Estado local | Angular Signals |
| Roteamento | Angular Router (lazy + guards) |
| Estilo | SCSS, CSS variables (theming) |
| Gráficos | SVG nativo (componentes próprios — sem dependências pesadas) |
| Ícones | SVG inline (set proprietário em `shared/icons`) |

---

## 3. Estrutura de pastas

```
src/
├── app/
│   ├── core/                 # Cross-cutting (singletons, infra)
│   │   ├── guards/           # auth.guard.ts, role.guard.ts
│   │   ├── models/           # interfaces de domínio
│   │   └── services/         # auth, theme, dashboard, region, alert, equipment
│   ├── shared/               # UI reutilizável e stateless
│   │   ├── components/
│   │   │   ├── status-badge/
│   │   │   ├── metric-card/
│   │   │   ├── page-header/
│   │   │   ├── theme-toggle/
│   │   │   ├── empty-state/
│   │   │   ├── loading-state/
│   │   │   └── charts/       # bar-chart, line-chart, donut-chart
│   │   ├── pipes/
│   │   └── directives/
│   ├── features/             # Feature modules (1 pasta por rota raiz)
│   │   ├── auth/login/
│   │   ├── dashboard/
│   │   ├── regions/
│   │   │   ├── regions-list/
│   │   │   └── region-detail/
│   │   ├── alerts/
│   │   ├── equipments/
│   │   └── settings/
│   ├── layout/               # Shell autenticado
│   │   ├── shell/
│   │   ├── sidebar/
│   │   └── topbar/
│   ├── mock/                 # Dados sintéticos
│   │   └── mock-data.ts
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── styles.scss               # Tema global, design tokens, animações
├── index.html
└── main.ts
```

---

## 4. Padrões de código

- **Standalone components** sempre. Nada de NgModule.
- **Signals** para estado local de componente; services expõem `Signal<T>` ou `Observable<T>` quando faz sentido.
- **Lazy loading** por feature em `app.routes.ts` via `loadComponent`.
- **Inputs/Outputs** com a sintaxe nova: `input()`, `output()`, `model()`.
- **Control flow** novo: `@if`, `@for`, `@switch` (nada de `*ngIf` / `*ngFor`).
- Nomes de arquivos em `kebab-case`; classes em `PascalCase`; signals em `camelCase`.
- Imports relativos curtos; sem barrels desnecessários.
- Templates inline para componentes pequenos (<60 linhas), separados quando crescem.

---

## 5. Padrões visuais (Design System)

### Design tokens (`styles.scss`)

CSS variables para cor, espaçamento, raio, sombra e tipografia. O tema (light/dark) troca apenas a paleta — todos os componentes consomem variáveis.

| Token | Light | Dark |
|---|---|---|
| `--bg-base` | `#f6f8fb` | `#0b0f17` |
| `--bg-elev-1` | `#ffffff` | `#121826` |
| `--bg-elev-2` | `#ffffff` | `#1a2233` |
| `--text-primary` | `#0f172a` | `#e6edf7` |
| `--text-muted` | `#64748b` | `#8a96ad` |
| `--border` | `#e5e9f0` | `#252e42` |
| `--accent` | `#5b8cff` | `#7aa2ff` |
| `--success` | `#10b981` | `#34d399` |
| `--warning` | `#f59e0b` | `#fbbf24` |
| `--danger` | `#ef4444` | `#f87171` |

### Componentes-base

- **Cards**: `border-radius: 16px`, sombra suave, borda 1px do `--border`.
- **Glassmorphism** sutil na topbar (`backdrop-filter: blur(12px)`).
- **Sidebar**: 240px expandida / 72px colapsada, ícones SVG.
- **Status semântico**: badge pill colorido (success / warning / danger).
- **Espaçamento**: escala de 4px (4, 8, 12, 16, 24, 32, 48).

---

## 6. Regras de UX

1. **Hierarquia clara**: KPI numérico grande, label pequeno, delta colorido.
2. **Feedback imediato**: hover, foco, loading skeleton, empty state.
3. **Status sempre visível**: cor + texto + ícone (acessibilidade).
4. **Filtros não escondem o estado**: contagem de resultados sempre exibida.
5. **Animações curtas** (150–250ms), `cubic-bezier(.4,0,.2,1)`.
6. **Transições de rota** com fade/slide leve.
7. **Roles simuladas** afetam a sidebar (itens ocultos por permissão).
8. **Dark mode** persiste em `localStorage` (`netguard.theme`).

---

## 7. Como executar

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
npm start
# abre em http://localhost:4200

# Build de produção
npm run build
```

**Login mockado**: qualquer email + qualquer senha entra. Para alternar role, use a tela de **Configurações**.

---

## 8. Como os dados mockados funcionam

Todos os mocks vivem em [`src/app/mock/mock-data.ts`](src/app/mock/mock-data.ts).

Cada service em `core/services/` importa o mock e expõe métodos como:

```ts
getRegions(): Observable<Region[]> {
  return of(MOCK_REGIONS).pipe(delay(250));
}
```

O `delay()` simula latência para que skeletons e estados de loading apareçam de verdade.

Para conectar a um backend real, basta substituir a implementação do service por chamadas `HttpClient` — a interface pública (assinatura dos métodos) já está estável.

---

## 9. Telas

| Rota | Componente | Roles |
|---|---|---|
| `/login` | `LoginPage` | público |
| `/app/dashboard` | `DashboardPage` | Admin, Manager |
| `/app/regions` | `RegionsListPage` | Admin, Manager, Operator |
| `/app/regions/:id` | `RegionDetailPage` | Admin, Manager, Operator |
| `/app/alerts` | `AlertsPage` | Admin, Manager, Operator |
| `/app/equipments` | `EquipmentsPage` | Admin, Operator |
| `/app/settings` | `SettingsPage` | Admin |

Itens fora da role do usuário **não aparecem** na sidebar e a rota é bloqueada por `roleGuard`.

---

## 10. Roles

| Role | Vê |
|---|---|
| **Admin** | Tudo (incluindo configurações e usuários) |
| **Manager** | Dashboard, regiões, alertas, relatórios |
| **Operator** | Regiões, equipamentos, alertas operacionais |

A role atual fica em `AuthService.currentUser()` (signal) e pode ser trocada em `/app/settings`.

---

## 11. Próximos passos — integração com backend .NET

1. **Criar `core/api/`** com clients tipados por feature (`RegionApi`, `AlertApi`, etc.) usando `HttpClient`.
2. **HTTP interceptor** para JWT (`Authorization: Bearer ...`) e refresh token.
3. **Trocar mocks por chamadas reais** mantendo a mesma assinatura dos services — nenhum componente precisa mudar.
4. **Error interceptor** global para mapear `401 → /login`, `403 → empty state`, `5xx → toast`.
5. **SignalR/WebSocket** para alertas em tempo real (substituir polling do dashboard).
6. **Feature flags** via endpoint `/me/features` para liberar telas por tenant.
7. **i18n** com `@angular/localize` (atualmente PT-BR hardcoded).
8. **Testes**: Vitest + Testing Library para componentes; Playwright para e2e.

---

## 12. Componentes compartilhados

- `StatusBadgeComponent` — pill colorido por status semântico.
- `MetricCardComponent` — KPI com label, valor, delta e ícone.
- `PageHeaderComponent` — título + breadcrumb + slot de ações.
- `ThemeToggleComponent` — switch sol/lua animado.
- `EmptyStateComponent` — ilustração + título + ação opcional.
- `LoadingStateComponent` — skeleton genérico.
- `BarChartComponent`, `LineChartComponent`, `DonutChartComponent` — gráficos SVG simples.

---

## 13. Convenções de commit (sugestão)

`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`. Escopo opcional: `feat(regions): add filter by score`.
