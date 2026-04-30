import { Component, computed, input } from '@angular/core';

export interface BarItem { label: string; value: number; level?: 'Stable' | 'Warning' | 'Critical'; }

@Component({
  selector: 'ng-bar-chart',
  standalone: true,
  template: `
    <div class="chart">
      @for (item of data(); track item.label) {
        <div class="row">
          <div class="lbl" [title]="item.label">{{ item.label }}</div>
          <div class="track">
            <div class="bar" [style.width.%]="(item.value / max()) * 100" [attr.data-level]="item.level"></div>
          </div>
          <div class="val">{{ item.value }}</div>
        </div>
      }
    </div>
  `,
  styles: [`
    .chart { display: flex; flex-direction: column; gap: 10px; }
    .row { display: grid; grid-template-columns: 140px 1fr 40px; align-items: center; gap: 12px; font-size: 12px; }
    .lbl { color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .track { height: 10px; background: var(--bg-elev-2); border-radius: 999px; overflow: hidden; }
    .bar {
      height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 70%, white 30%));
      transition: width var(--dur-slow) var(--ease);
    }
    .bar[data-level='Stable']   { background: linear-gradient(90deg, var(--success), color-mix(in srgb, var(--success) 60%, white 40%)); }
    .bar[data-level='Warning']  { background: linear-gradient(90deg, var(--warning), color-mix(in srgb, var(--warning) 60%, white 40%)); }
    .bar[data-level='Critical'] { background: linear-gradient(90deg, var(--danger), color-mix(in srgb, var(--danger) 60%, white 40%)); }
    .val { font-variant-numeric: tabular-nums; font-weight: 600; text-align: right; }
  `],
})
export class BarChartComponent {
  readonly data = input.required<BarItem[]>();
  readonly max = computed(() => Math.max(100, ...this.data().map(d => d.value)));
}
