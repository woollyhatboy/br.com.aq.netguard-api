import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Alert, Region } from '../../core/models';
import { AlertService } from '../../core/services/alert.service';
import { RegionService } from '../../core/services/region.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'ng-alerts',
  standalone: true,
  imports: [DatePipe, RouterLink, PageHeaderComponent, StatusBadgeComponent, EmptyStateComponent, LoadingStateComponent],
  template: `
    <ng-page-header
      eyebrow="Alerts"
      title="Incident inbox"
      subtitle="{{ critical() }} critical · {{ warning() }} under attention. Updated in real time.">
      <button class="btn btn-primary">Mark all as read</button>
    </ng-page-header>

    <div class="filters card">
      <button class="chip" [class.active]="filter() === 'all'"      (click)="filter.set('all')">All</button>
      <button class="chip" [class.active]="filter() === 'Critical'" (click)="filter.set('Critical')" data-level="Critical">Critical</button>
      <button class="chip" [class.active]="filter() === 'Warning'"  (click)="filter.set('Warning')"  data-level="Warning">Warning</button>
    </div>

    @if (loading()) {
      <div class="card" style="padding: 24px"><ng-loading-state [rows]="6" /></div>
    } @else if (filtered().length === 0) {
      <div class="card"><ng-empty-state title="No alerts" subtitle="All quiet here — great time for a coffee." /></div>
    } @else {
      <ul class="alerts stagger">
        @for (a of filtered(); track a.id) {
          <li class="card alert" [attr.data-level]="a.level">
            <div class="left">
              <ng-status-badge [kind]="a.level" />
              <small class="muted">{{ a.createdAt | date:'short' }}</small>
            </div>
            <div class="body">
              <a class="region" [routerLink]="['/app/regions', a.regionId]">{{ regionName(a.regionId) }}</a>
              <h3>{{ a.message }}</h3>
              <p class="muted"><strong>Recommendation:</strong> {{ a.recommendation }}</p>
            </div>
            <div class="right">
              <button class="btn btn-ghost sm">Acknowledge</button>
              <a class="btn btn-primary sm" [routerLink]="['/app/regions', a.regionId]">Investigate →</a>
            </div>
          </li>
        }
      </ul>
    }
  `,
  styles: [`
    :host { display: block; }
    .filters { display: flex; gap: 6px; padding: 10px; margin-bottom: 16px; }
    .chip { padding: 8px 14px; border-radius: var(--r-pill); border: 1px solid var(--border); background: var(--bg-elev-2); font-size: 12px; font-weight: 500; color: var(--text-secondary); }
    .chip.active { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
    .chip[data-level='Critical'].active { background: var(--danger-soft); color: var(--danger); }
    .chip[data-level='Warning'].active  { background: var(--warning-soft); color: var(--warning); }

    .alerts { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
    .alert { display: grid; grid-template-columns: 140px 1fr 160px; gap: 20px; padding: 18px 22px; align-items: stretch; transition: transform var(--dur-fast) var(--ease); border-left: 3px solid transparent; }
    .alert:hover { transform: translateY(-1px); }
    .alert[data-level='Critical'] { border-left-color: var(--danger); }
    .alert[data-level='Warning']  { border-left-color: var(--warning); }
    .left { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
    .body h3 { font-size: 14px; margin: 6px 0; }
    .body p  { font-size: 12px; margin: 0; }
    .region { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent); font-weight: 600; }
    .right { display: flex; flex-direction: column; gap: 8px; }
    .right .btn { flex: 1; width: 100%; justify-content: center; }
    .btn.sm { padding: 8px 12px; font-size: 12px; }
    @media (max-width: 800px) {
      .alert { grid-template-columns: 1fr; gap: 14px; padding: 16px; align-items: stretch; }
      .left { flex-direction: row; align-items: center; gap: 12px; }
      .right { flex-direction: row; justify-content: flex-end; flex-wrap: wrap; }
      .right .btn { flex: 1; justify-content: center; min-width: 0; }
    }
    @media (max-width: 720px) {
      .filters { flex-wrap: wrap; }
    }
  `],
})
export class AlertsPage implements OnInit {
  private alertSvc = inject(AlertService);
  private regionSvc = inject(RegionService);

  readonly alerts = signal<Alert[]>([]);
  readonly regions = signal<Region[]>([]);
  readonly loading = signal(true);
  readonly filter = signal<'all' | 'Critical' | 'Warning'>('all');

  readonly filtered = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.alerts() : this.alerts().filter(a => a.level === f);
  });
  readonly critical = computed(() => this.alerts().filter(a => a.level === 'Critical').length);
  readonly warning = computed(() => this.alerts().filter(a => a.level === 'Warning').length);

  ngOnInit() {
    this.alertSvc.list().subscribe(a => { this.alerts.set(a); this.loading.set(false); });
    this.regionSvc.list().subscribe(r => this.regions.set(r));
  }

  regionName(id: string): string {
    return this.regions().find(r => r.id === id)?.name ?? id;
  }
}
