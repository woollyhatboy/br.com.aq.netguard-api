import { Component, computed, input } from '@angular/core';

export interface DonutSlice { label: string; value: number; color: string; }

@Component({
  selector: 'ng-donut-chart',
  standalone: true,
  template: `
    <div class="donut-wrap">
      <svg viewBox="0 0 120 120" class="donut">
        <circle cx="60" cy="60" r="48" fill="none" stroke="var(--bg-elev-2)" stroke-width="14"/>
        @for (seg of segments(); track seg.label) {
          <circle cx="60" cy="60" r="48" fill="none"
            [attr.stroke]="seg.color"
            stroke-width="14"
            stroke-linecap="butt"
            [attr.stroke-dasharray]="seg.dash"
            [attr.stroke-dashoffset]="seg.offset"
            transform="rotate(-90 60 60)"
            class="seg"/>
        }
        <text x="60" y="56" text-anchor="middle" class="big">{{ total() }}</text>
        <text x="60" y="74" text-anchor="middle" class="small">{{ caption() }}</text>
      </svg>
      <ul class="legend">
        @for (s of data(); track s.label) {
          <li>
            <span class="sw" [style.background]="s.color"></span>
            <span class="lbl">{{ s.label }}</span>
            <span class="val">{{ s.value }}</span>
          </li>
        }
      </ul>
    </div>
  `,
  styles: [`
    .donut-wrap { display: flex; gap: 20px; align-items: center; }
    .donut { width: 140px; height: 140px; flex-shrink: 0; }
    .seg { transition: stroke-dashoffset var(--dur-slow) var(--ease); }
    .big { font-size: 20px; font-weight: 700; fill: var(--text-primary); font-family: var(--font-sans); }
    .small { font-size: 9px; fill: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; }
    .legend { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .legend li { display: grid; grid-template-columns: 12px 1fr auto; gap: 10px; align-items: center; font-size: 13px; }
    .sw { width: 10px; height: 10px; border-radius: 3px; }
    .lbl { color: var(--text-secondary); }
    .val { font-weight: 600; font-variant-numeric: tabular-nums; }
  `],
})
export class DonutChartComponent {
  readonly data = input.required<DonutSlice[]>();
  readonly caption = input<string>('total');

  protected readonly total = computed(() => this.data().reduce((s, d) => s + d.value, 0));

  protected readonly segments = computed(() => {
    const tot = this.total() || 1;
    const C = 2 * Math.PI * 48;
    let acc = 0;
    return this.data().map(s => {
      const len = (s.value / tot) * C;
      const seg = { label: s.label, color: s.color, dash: `${len} ${C - len}`, offset: -acc };
      acc += len;
      return seg;
    });
  });
}
