import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService, DashboardSnapshot } from '../../core/services/dashboard.service';
import { AlertService } from '../../core/services/alert.service';
import { Alert, Region } from '../../core/models';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { BarChartComponent } from '../../shared/components/charts/bar-chart.component';
import { LineChartComponent } from '../../shared/components/charts/line-chart.component';
import { DonutChartComponent } from '../../shared/components/charts/donut-chart.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';

@Component({
  selector: 'ng-dashboard',
  standalone: true,
  imports: [
    DecimalPipe, RouterLink, MetricCardComponent, PageHeaderComponent, StatusBadgeComponent,
    BarChartComponent, LineChartComponent, DonutChartComponent, LoadingStateComponent,
  ],
  template: `
    <ng-page-header
      eyebrow="Overview"
      title="Operations health at a glance"
      subtitle="Predictive monitoring of {{ snap()?.kpis?.total ?? 0 }} regions. Updated moments ago.">
      <button class="btn">Export report</button>
      <button class="btn btn-primary">New analysis</button>
    </ng-page-header>

    @if (snap(); as s) {
      <section class="kpi-grid stagger">
        <ng-metric-card label="Monitored regions" [value]="s.kpis.total" hint="active coverage across 4 cities" [icon]="ICON.map" />
        <ng-metric-card label="Stable" [value]="s.kpis.stable" [delta]="2" iconBg="var(--success-soft)" [icon]="ICON.shield" />
        <ng-metric-card label="Under attention" [value]="s.kpis.warning" [delta]="-1" iconBg="var(--warning-soft)" [icon]="ICON.warning" />
        <ng-metric-card label="Critical" [value]="s.kpis.critical" [delta]="1" iconBg="var(--danger-soft)" [icon]="ICON.danger" />
        <ng-metric-card label="Active alerts" [value]="s.kpis.activeAlerts" hint="3 critical require action" [icon]="ICON.bell" />
        <ng-metric-card label="Average score" [value]="s.kpis.averageScore + '/100'" [delta]="-3" iconBg="var(--accent-soft)" [icon]="ICON.gauge" />
      </section>

      <section class="grid-2 fade-in-up">
        <div class="card panel">
          <div class="panel-head">
            <h2>Global stability trend</h2>
            <span class="muted">last 12 hours</span>
          </div>
          <ng-line-chart [data]="s.trend" [height]="220" />
          <div class="trend-legend">
            <div><strong>{{ last(s.trend) }}</strong><small class="muted">current score</small></div>
            <div><strong [class.up]="trendDelta(s.trend) >= 0" [class.down]="trendDelta(s.trend) < 0">{{ trendDelta(s.trend) >= 0 ? '+' : '' }}{{ trendDelta(s.trend) }}</strong><small class="muted">vs. start</small></div>
            <div><strong>{{ avg(s.trend) }}</strong><small class="muted">12h average</small></div>
          </div>
        </div>

        <div class="card panel">
          <div class="panel-head">
            <h2>Status distribution</h2>
            <span class="muted">snapshot</span>
          </div>
          <ng-donut-chart [data]="s.statusDistribution" caption="regions" />
        </div>
      </section>

      <section class="grid-2 fade-in-up">
        <div class="card panel">
          <div class="panel-head">
            <h2>Risk score by region</h2>
            <a routerLink="/app/regions" class="link">View all →</a>
          </div>
          <ng-bar-chart [data]="s.scoreByRegion" />
        </div>

        <div class="card panel">
          <div class="panel-head">
            <h2>Top 5 most unstable regions</h2>
            <span class="muted">lowest score</span>
          </div>
          <ul class="rank">
            @for (r of s.topRisk; track r.id) {
              <li>
                <a [routerLink]="['/app/regions', r.id]" class="rank-row">
                  <span class="rank-num">{{ $index + 1 }}</span>
                  <span class="rank-name">
                    <strong>{{ r.name }}</strong>
                    <small class="muted">{{ r.city }} · {{ r.customers | number }} customers</small>
                  </span>
                  <span class="rank-score" [attr.data-level]="r.status">{{ r.score }}</span>
                  <ng-status-badge [kind]="r.status" />
                </a>
              </li>
            }
          </ul>
        </div>
      </section>

      <section class="card panel fade-in-up">
        <div class="panel-head">
          <h2>Latest alerts</h2>
          <a routerLink="/app/alerts" class="link">Full inbox →</a>
        </div>
        @if (alerts().length) {
          <ul class="alert-list">
            @for (a of alerts().slice(0,5); track a.id) {
              <li class="alert-row">
                <ng-status-badge [kind]="a.level" />
                <div class="alert-msg">
                  <strong>{{ regionName(a.regionId) }}</strong>
                  <span>{{ a.message }}</span>
                </div>
                <small class="muted">{{ relTime(a.createdAt) }}</small>
              </li>
            }
          </ul>
        } @else {
          <ng-loading-state [rows]="5" />
        }
      </section>
    } @else {
      <div class="card panel"><ng-loading-state [rows]="6" /></div>
    }
  `,
  styles: [`
    :host { display: block; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 16px; margin-bottom: 28px; }
    .grid-2 { display: grid; grid-template-columns: 1.4fr 1fr; gap: 18px; margin-bottom: 18px; }
    @media (max-width: 1080px) { .grid-2 { grid-template-columns: 1fr; } }
    .panel { padding: 22px; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; gap: 12px; flex-wrap: wrap; }
    .panel-head h2 { font-size: 15px; }
    .link { color: var(--accent); font-size: 13px; font-weight: 500; }

    .trend-legend { display: flex; gap: 24px; padding-top: 16px; margin-top: 8px; border-top: 1px solid var(--border); flex-wrap: wrap; }
    .trend-legend > div { display: flex; flex-direction: column; }
    .trend-legend strong { font-size: 18px; }
    .trend-legend strong.up { color: var(--success); }
    .trend-legend strong.down { color: var(--danger); }
    .trend-legend small { font-size: 11px; }

    .rank { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px; }
    .rank-row { display: grid; grid-template-columns: 28px 1fr 50px auto; align-items: center; gap: 14px; padding: 10px 8px; border-radius: 10px; transition: background var(--dur-fast) var(--ease); }
    .rank-row:hover { background: var(--bg-elev-2); }
    .rank-num { width: 26px; height: 26px; border-radius: 8px; background: var(--bg-elev-2); display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 12px; color: var(--text-muted); }
    .rank-name { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
    .rank-name strong { font-size: 13px; }
    .rank-name small { font-size: 11px; }
    .rank-score { font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }
    .rank-score[data-level='Stable']   { color: var(--success); }
    .rank-score[data-level='Warning']  { color: var(--warning); }
    .rank-score[data-level='Critical'] { color: var(--danger); }

    .alert-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px; }
    .alert-row { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; padding: 12px 8px; border-radius: 10px; transition: background var(--dur-fast) var(--ease); }
    .alert-row:hover { background: var(--bg-elev-2); }
    .alert-msg { display: flex; flex-direction: column; line-height: 1.3; min-width: 0; }
    .alert-msg strong { font-size: 13px; }
    .alert-msg span { color: var(--text-secondary); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    @media (max-width: 720px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 20px; }
      .panel { padding: 16px; }
      .panel-head { margin-bottom: 12px; }
      .trend-legend { gap: 16px; }
      .trend-legend strong { font-size: 16px; }
      .rank-row { grid-template-columns: 26px 1fr auto; gap: 10px; padding: 10px 6px; }
      .rank-row ng-status-badge { display: none; }
      .alert-row { grid-template-columns: auto 1fr; padding: 10px 6px; }
      .alert-row small { grid-column: 2; font-size: 11px; }
      .alert-msg span { white-space: normal; }
    }
  `],
})
export class DashboardPage implements OnInit {
  private dashSvc = inject(DashboardService);
  private alertSvc = inject(AlertService);

  readonly snap = signal<DashboardSnapshot | null>(null);
  readonly alerts = signal<Alert[]>([]);

  protected readonly ICON = {
    map: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--success)" stroke-width="2"><path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-4z"/><path d="m9 12 2 2 4-4"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--warning)" stroke-width="2"><path d="M12 3 2 21h20L12 3z"/><path d="M12 9v6M12 18v.01"/></svg>`,
    danger: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--danger)" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16v.01"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 5 3 6 3 6H3s3-1 3-6"/></svg>`,
    gauge: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M4 14a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/></svg>`,
  };

  ngOnInit() {
    this.dashSvc.snapshot().subscribe(s => this.snap.set(s));
    this.alertSvc.list().subscribe(a => this.alerts.set(a));
  }

  regionName(id: string): string {
    const s = this.snap();
    if (!s) return id;
    return s.topRisk.find(r => r.id === id)?.name ?? this.fallbackName(id);
  }

  private fallbackName(id: string): string {
    return ({
      'r-001': 'Centro Sul',  'r-002': 'Zona Norte',    'r-003': 'Vila Madalena',
      'r-004': 'Tatuapé',     'r-005': 'Boa Viagem',     'r-006': 'Pina',
      'r-007': 'Asa Sul',     'r-008': 'Asa Norte',      'r-009': 'Copacabana',
      'r-010': 'Barra da Tijuca', 'r-011': 'Savassi',    'r-012': 'Pampulha',
    } as Record<string, string>)[id] ?? id;
  }

  last(arr: number[]): number { return arr[arr.length - 1] ?? 0; }
  avg(arr: number[]): number { return arr.length ? Math.round(arr.reduce((s, n) => s + n, 0) / arr.length) : 0; }
  trendDelta(arr: number[]): number { return arr.length ? this.last(arr) - arr[0] : 0; }

  relTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.round(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.round(h / 24)}d ago`;
  }
}
