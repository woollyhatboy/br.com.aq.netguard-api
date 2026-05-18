import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Alert, Equipment, Region, TelemetryEvent } from '../../core/models';
import { AlertService } from '../../core/services/alert.service';
import { EquipmentService } from '../../core/services/equipment.service';
import { RegionService } from '../../core/services/region.service';
import { LineChartComponent } from '../../shared/components/charts/line-chart.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'ng-region-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, PageHeaderComponent, MetricCardComponent, StatusBadgeComponent, LineChartComponent, LoadingStateComponent],
  template: `
    @if (region(); as r) {
      <ng-page-header
        eyebrow="Region detail"
        [title]="r.name"
        [subtitle]="r.city + ' · ' + (r.customers | number) + ' customers'">
        <a class="btn btn-ghost" routerLink="/app/regions">← Back</a>
        <ng-status-badge [kind]="r.status" />
      </ng-page-header>

      <section class="kpi-grid stagger">
        <ng-metric-card label="Risk score" [value]="r.score + '/100'" />
        <ng-metric-card label="Avg. latency" [value]="r.latencyMs + ' ms'" />
        <ng-metric-card label="Packet loss" [value]="r.packetLossPct + '%'" />
        <ng-metric-card label="Disconnects" [value]="r.disconnects" />
        <ng-metric-card label="Open tickets" [value]="r.ticketsOpen" />
      </section>

      <section class="grid-2 fade-in-up">
        <div class="card panel">
          <div class="panel-head">
            <h2>Score evolution (12h)</h2>
            <span class="muted">trend</span>
          </div>
          <ng-line-chart [data]="r.trend" [color]="trendColor(r.status)" [height]="220" />
        </div>

        <div class="card panel">
          <div class="panel-head"><h2>Preventive recommendations</h2></div>
          <ul class="recs">
            @for (rec of recommendations(r); track $index) {
              <li>
                <span class="bullet" [attr.data-level]="rec.level"></span>
                <div>
                  <strong>{{ rec.title }}</strong>
                  <p class="muted">{{ rec.body }}</p>
                </div>
              </li>
            }
          </ul>
        </div>
      </section>

      <section class="grid-2 fade-in-up">
        <div class="card panel">
          <div class="panel-head"><h2>Associated equipment</h2></div>
          @if (equipments().length) {
            <div class="table-wrap">
            <table class="mini">
              <thead><tr><th>Name</th><th>Type</th><th>Status</th><th class="num">Risk</th></tr></thead>
              <tbody>
                @for (e of equipments(); track e.id) {
                  <tr>
                    <td><strong>{{ e.name }}</strong></td>
                    <td>{{ e.type }}</td>
                    <td><ng-status-badge [kind]="e.status" /></td>
                    <td class="num">{{ e.riskScore }}</td>
                  </tr>
                }
              </tbody>
            </table>
            </div>
          } @else { <ng-loading-state [rows]="3" /> }
        </div>

        <div class="card panel">
          <div class="panel-head"><h2>Region alerts</h2></div>
          @if (alerts().length) {
            <ul class="alerts">
              @for (a of alerts(); track a.id) {
                <li>
                  <ng-status-badge [kind]="a.level" />
                  <div>
                    <strong>{{ a.message }}</strong>
                    <p class="muted">{{ a.recommendation }}</p>
                    <small class="muted">{{ a.createdAt | date:'short' }}</small>
                  </div>
                </li>
              }
            </ul>
          } @else {
            <p class="muted">No active alerts for this region.</p>
          }
        </div>
      </section>

      <section class="card panel fade-in-up">
        <div class="panel-head"><h2>Telemetry history (last 24h)</h2></div>
        @if (telemetry().length) {
          <div class="table-wrap">
            <table class="mini">
              <thead><tr><th>Time</th><th class="num">Latency</th><th class="num">Packet Loss</th><th class="num">Disconnects</th></tr></thead>
              <tbody>
                @for (t of telemetry().slice().reverse().slice(0, 12); track t.id) {
                  <tr>
                    <td>{{ t.timestamp | date:'short' }}</td>
                    <td class="num">{{ t.latencyMs }} ms</td>
                    <td class="num">{{ t.packetLossPct }}%</td>
                    <td class="num">{{ t.disconnects }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else { <ng-loading-state [rows]="4" /> }
      </section>
    } @else {
      <div class="card panel"><ng-loading-state [rows]="6" /></div>
    }
  `,
  styles: [`
    :host { display: block; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; }
    @media (max-width: 980px) { .grid-2 { grid-template-columns: 1fr; } }
    .panel { padding: 22px; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .panel-head h2 { font-size: 15px; }

    .recs { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
    .recs li { display: grid; grid-template-columns: 14px 1fr; gap: 14px; }
    .recs strong { display: block; font-size: 13px; margin-bottom: 4px; }
    .recs p { margin: 0; font-size: 12px; line-height: 1.5; }
    .bullet { width: 10px; height: 10px; border-radius: 50%; margin-top: 6px; background: var(--accent); }
    .bullet[data-level='warn'] { background: var(--warning); }
    .bullet[data-level='crit'] { background: var(--danger); }

    table.mini { width: 100%; border-collapse: collapse; }
    table.mini th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); padding: 8px 10px; text-align: left; border-bottom: 1px solid var(--border); }
    table.mini td { padding: 10px; font-size: 13px; border-bottom: 1px solid var(--border); }
    table.mini tr:last-child td { border-bottom: none; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .table-wrap { overflow-x: auto; }

    .alerts { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
    .alerts li { display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: start; }
    .alerts strong { display: block; font-size: 13px; }
    .alerts p { margin: 4px 0; font-size: 12px; }
    .alerts small { font-size: 11px; }

    @media (max-width: 720px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .panel { padding: 16px; }
      .panel-head { margin-bottom: 12px; }
      table.mini { min-width: 480px; }
    }
  `],
})
export class RegionDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private regionSvc = inject(RegionService);
  private alertSvc = inject(AlertService);
  private equipSvc = inject(EquipmentService);

  readonly region = signal<Region | undefined>(undefined);
  readonly telemetry = signal<TelemetryEvent[]>([]);
  readonly equipments = signal<Equipment[]>([]);
  readonly alerts = signal<Alert[]>([]);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.regionSvc.get(id).subscribe(r => this.region.set(r));
    this.regionSvc.telemetry(id).subscribe(t => this.telemetry.set(t));
    this.equipSvc.byRegion(id).subscribe(e => this.equipments.set(e));
    this.alertSvc.byRegion(id).subscribe(a => this.alerts.set(a));
  }

  trendColor(status: Region['status']): string {
    return status === 'Critical' ? 'var(--danger)' : status === 'Warning' ? 'var(--warning)' : 'var(--success)';
  }

  recommendations(r: Region): { title: string; body: string; level: 'info' | 'warn' | 'crit' }[] {
    const recs: { title: string; body: string; level: 'info' | 'warn' | 'crit' }[] = [];
    if (r.packetLossPct > 3) recs.push({ title: 'Inspect primary OLT', body: 'Sustained packet loss above 3%. Check optics and main splitter.', level: 'crit' });
    if (r.latencyMs > 60) recs.push({ title: 'Investigate uplink', body: 'Latency above baseline. Validate congestion on the metropolitan ring.', level: 'warn' });
    if (r.ticketsOpen > 20) recs.push({ title: 'Escalate to N2 support', body: 'Open tickets above threshold — possible mass incident in progress.', level: 'warn' });
    if (r.disconnects > 10) recs.push({ title: 'Schedule preventive maintenance', body: 'Disconnect spikes suggest instability in a downstream device.', level: 'warn' });
    if (recs.length === 0) recs.push({ title: 'No actions required', body: 'All metrics within expected baseline. Keep monitoring.', level: 'info' });
    return recs;
  }
}
