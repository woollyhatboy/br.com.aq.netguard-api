import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Region, RegionStatus } from '../../core/models';
import { RegionService } from '../../core/services/region.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';

@Component({
  selector: 'ng-regions-list',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, EmptyStateComponent, LoadingStateComponent],
  template: `
    <ng-page-header
      eyebrow="Regions"
      title="Monitored regions"
      subtitle="Current status, predictive score and metrics for each served region.">
      <button class="btn">Export CSV</button>
    </ng-page-header>

    <div class="filters card fade-in-up">
      <div class="search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="bare" type="search" placeholder="Search by name or city..."
               [ngModel]="search()" (ngModelChange)="search.set($event)" name="q" />
      </div>
      <div class="chips">
        @for (s of statuses; track s) {
          <button class="chip" type="button" [class.active]="status() === s" (click)="status.set(s)" [attr.data-level]="s">
            {{ s === 'all' ? 'All' : s }}
          </button>
        }
      </div>
      <select class="input" [ngModel]="city()" (ngModelChange)="city.set($event)" name="city" style="max-width: 200px">
        <option value="all">All cities</option>
        @for (c of cities(); track c) { <option [value]="c">{{ c }}</option> }
      </select>
    </div>

    <div class="card table-card fade-in-up">
      @if (loading()) {
        <div style="padding: 24px"><ng-loading-state [rows]="6" /></div>
      } @else if (filtered().length === 0) {
        <ng-empty-state title="No regions found" subtitle="Adjust the filters to see more results." />
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Region</th>
                <th>City</th>
                <th>Status</th>
                <th class="num">Score</th>
                <th class="num">Avg. Latency</th>
                <th class="num">Packet Loss</th>
                <th class="num">Disconnects</th>
                <th class="num">Tickets</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (r of filtered(); track r.id) {
                <tr>
                  <td>
                    <strong>{{ r.name }}</strong>
                    <small class="muted">{{ r.customers | number }} customers</small>
                  </td>
                  <td>{{ r.city }}</td>
                  <td><ng-status-badge [kind]="r.status" /></td>
                  <td class="num"><span class="score" [attr.data-level]="r.status">{{ r.score }}</span></td>
                  <td class="num">{{ r.latencyMs }} ms</td>
                  <td class="num">{{ r.packetLossPct }}%</td>
                  <td class="num">{{ r.disconnects }}</td>
                  <td class="num">{{ r.ticketsOpen }}</td>
                  <td><a class="btn btn-ghost sm" [routerLink]="['/app/regions', r.id]">Details →</a></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="footer">
          <span class="muted">Showing <strong>{{ filtered().length }}</strong> of <strong>{{ regions().length }}</strong> regions</span>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .filters { display: flex; gap: 12px; padding: 14px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
    .search { flex: 1; min-width: 240px; display: flex; align-items: center; gap: 8px; padding: 10px 14px; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--bg-elev-2); color: var(--text-muted); }
    .search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
    .bare { flex: 1; background: transparent; border: none; outline: none; color: var(--text-primary); font-size: 14px; }
    .chips { display: flex; gap: 6px; }
    .chip {
      padding: 7px 14px; border-radius: var(--r-pill);
      background: var(--bg-elev-2); border: 1px solid var(--border);
      font-size: 12px; font-weight: 500;
      color: var(--text-secondary);
    }
    .chip.active { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
    .chip[data-level='Stable'].active   { background: var(--success-soft); color: var(--success); }
    .chip[data-level='Warning'].active  { background: var(--warning-soft); color: var(--warning); }
    .chip[data-level='Critical'].active { background: var(--danger-soft); color: var(--danger); }

    .table-card { padding: 0; overflow: hidden; }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; border-collapse: collapse; min-width: 880px; }
    th, td { padding: 14px 18px; text-align: left; font-size: 13px; vertical-align: middle; }
    th { background: var(--bg-elev-2); color: var(--text-muted); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid var(--border); }
    tbody tr { border-bottom: 1px solid var(--border); transition: background var(--dur-fast) var(--ease); }
    tbody tr:last-child { border-bottom: none; }
    tbody tr:hover { background: var(--bg-elev-2); }
    td strong { display: block; font-weight: 600; }
    td small { display: block; font-size: 11px; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .score { font-weight: 700; }
    .score[data-level='Stable']   { color: var(--success); }
    .score[data-level='Warning']  { color: var(--warning); }
    .score[data-level='Critical'] { color: var(--danger); }
    .btn.sm { padding: 6px 10px; font-size: 12px; }
    .footer { padding: 12px 18px; border-top: 1px solid var(--border); font-size: 12px; }

    @media (max-width: 720px) {
      .filters { padding: 12px; gap: 10px; }
      .search { flex: 1 0 100%; min-width: 0; }
      .chips { flex: 1 0 100%; flex-wrap: wrap; }
      .filters select.input { max-width: 100% !important; flex: 1 0 100%; }
      th, td { padding: 12px 14px; }
      .footer { padding: 12px 14px; }
    }
  `],
})
export class RegionsListPage implements OnInit {
  private regionSvc = inject(RegionService);

  readonly regions = signal<Region[]>([]);
  readonly loading = signal(true);

  readonly search = signal('');
  readonly status = signal<RegionStatus | 'all'>('all');
  readonly city = signal<string>('all');

  protected readonly statuses: ('all' | RegionStatus)[] = ['all', 'Stable', 'Warning', 'Critical'];

  readonly cities = computed(() => Array.from(new Set(this.regions().map(r => r.city))).sort());

  readonly filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const st = this.status();
    const ct = this.city();
    return this.regions().filter(r =>
      (st === 'all' || r.status === st) &&
      (ct === 'all' || r.city === ct) &&
      (!q || r.name.toLowerCase().includes(q) || r.city.toLowerCase().includes(q))
    );
  });

  ngOnInit() {
    this.regionSvc.list().subscribe(rs => {
      this.regions.set(rs);
      this.loading.set(false);
    });
  }
}
