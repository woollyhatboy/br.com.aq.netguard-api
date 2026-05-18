import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Equipment, Region } from '../../core/models';
import { EquipmentService } from '../../core/services/equipment.service';
import { RegionService } from '../../core/services/region.service';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'ng-equipments',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent],
  template: `
    <ng-page-header
      eyebrow="Equipment"
      title="Network inventory"
      subtitle="OLTs, switches, routers and splitters under monitoring.">
    </ng-page-header>

    <div class="filters card">
      <input class="input" type="search" placeholder="Search equipment..."
             [ngModel]="search()" (ngModelChange)="search.set($event)" name="q" />
      <div class="chips">
        @for (s of statuses; track s) {
          <button class="chip" [class.active]="status() === s" (click)="status.set(s)" [attr.data-level]="s">
            {{ s === 'all' ? 'All' : s }}
          </button>
        }
      </div>
    </div>

    <div class="card">
      @if (loading()) {
        <div style="padding: 24px"><ng-loading-state [rows]="6" /></div>
      } @else {
        <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Equipment</th>
              <th>Type</th>
              <th>Region</th>
              <th>Status</th>
              <th>Last event</th>
              <th class="num">Risk</th>
            </tr>
          </thead>
          <tbody>
            @for (e of filtered(); track e.id) {
              <tr>
                <td><strong>{{ e.name }}</strong></td>
                <td>{{ e.type }}</td>
                <td><a [routerLink]="['/app/regions', e.regionId]" class="link">{{ regionName(e.regionId) }}</a></td>
                <td><ng-status-badge [kind]="e.status" /></td>
                <td>{{ e.lastEventAt | date:'short' }}</td>
                <td class="num">
                  <span class="risk-bar"><span [style.width.%]="e.riskScore" [attr.data-level]="riskLevel(e.riskScore)"></span></span>
                  <small>{{ e.riskScore }}</small>
                </td>
              </tr>
            }
          </tbody>
        </table>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .filters { display: flex; gap: 12px; padding: 12px; margin-bottom: 16px; align-items: center; }
    .filters .input { flex: 1; max-width: 320px; }
    .chips { display: flex; gap: 6px; }
    .chip { padding: 7px 14px; border-radius: var(--r-pill); border: 1px solid var(--border); background: var(--bg-elev-2); font-size: 12px; color: var(--text-secondary); }
    .chip.active { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
    .chip[data-level='Online'].active   { background: var(--success-soft); color: var(--success); }
    .chip[data-level='Degraded'].active { background: var(--warning-soft); color: var(--warning); }
    .chip[data-level='Offline'].active  { background: var(--danger-soft); color: var(--danger); }

    .card { padding: 0; overflow: hidden; }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; border-collapse: collapse; min-width: 760px; }
    th, td { padding: 14px 18px; text-align: left; font-size: 13px; }
    th { background: var(--bg-elev-2); color: var(--text-muted); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid var(--border); }
    tbody tr { border-bottom: 1px solid var(--border); transition: background var(--dur-fast) var(--ease); }
    tbody tr:hover { background: var(--bg-elev-2); }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .num small { display: inline-block; min-width: 26px; text-align: right; margin-left: 8px; }
    .risk-bar { display: inline-block; width: 100px; height: 6px; border-radius: 999px; background: var(--bg-elev-2); overflow: hidden; vertical-align: middle; }
    .risk-bar > span { display: block; height: 100%; background: var(--success); transition: width var(--dur-slow) var(--ease); }
    .risk-bar > span[data-level='warn'] { background: var(--warning); }
    .risk-bar > span[data-level='crit'] { background: var(--danger); }
    .link { color: var(--accent); }

    @media (max-width: 720px) {
      .filters { flex-wrap: wrap; padding: 12px; gap: 10px; }
      .filters .input { max-width: 100%; width: 100%; }
      .chips { flex-wrap: wrap; }
      th, td { padding: 12px 14px; }
      .risk-bar { width: 60px; }
    }
  `],
})
export class EquipmentsPage implements OnInit {
  private equipSvc = inject(EquipmentService);
  private regionSvc = inject(RegionService);

  readonly equipments = signal<Equipment[]>([]);
  readonly regions = signal<Region[]>([]);
  readonly loading = signal(true);

  readonly search = signal('');
  readonly status = signal<'all' | 'Online' | 'Degraded' | 'Offline'>('all');
  protected readonly statuses: ('all' | 'Online' | 'Degraded' | 'Offline')[] = ['all', 'Online', 'Degraded', 'Offline'];

  readonly filtered = computed(() => {
    const q = this.search().toLowerCase();
    const st = this.status();
    return this.equipments().filter(e =>
      (st === 'all' || e.status === st) &&
      (!q || e.name.toLowerCase().includes(q) || e.type.toLowerCase().includes(q))
    );
  });

  ngOnInit() {
    this.equipSvc.list().subscribe(e => { this.equipments.set(e); this.loading.set(false); });
    this.regionSvc.list().subscribe(r => this.regions.set(r));
  }

  regionName(id: string): string { return this.regions().find(r => r.id === id)?.name ?? id; }
  riskLevel(s: number): 'ok' | 'warn' | 'crit' { return s >= 60 ? 'crit' : s >= 30 ? 'warn' : 'ok'; }
}
