import { Component, input } from '@angular/core';

@Component({
  selector: 'ng-metric-card',
  standalone: true,
  template: `
    <div class="metric card">
      <div class="head">
        <span class="label">{{ label() }}</span>
        @if (icon()) {
          <span class="icon" [style.background]="iconBg()" [innerHTML]="icon()"></span>
        }
      </div>
      <div class="value">{{ value() }}</div>
      @if (delta() !== null && delta() !== undefined) {
        <div class="delta" [class.up]="(delta() ?? 0) >= 0" [class.down]="(delta() ?? 0) < 0">
          {{ (delta() ?? 0) >= 0 ? '▲' : '▼' }} {{ Math.abs(delta() ?? 0) }}{{ deltaSuffix() }}
          <span class="muted">{{ deltaLabel() }}</span>
        </div>
      } @else if (hint()) {
        <div class="muted hint">{{ hint() }}</div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .metric { padding: 20px 22px; display: flex; flex-direction: column; gap: 10px; min-height: 124px; }
    .head { display: flex; align-items: center; justify-content: space-between; }
    .label { color: var(--text-muted); font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.06em; }
    .icon { width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; }
    .value { font-size: 30px; font-weight: 700; letter-spacing: -0.02em; }
    .delta { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; }
    .delta.up { color: var(--success); }
    .delta.down { color: var(--danger); }
    .delta .muted { font-weight: 400; }
    .hint { font-size: 12px; }
  `],
})
export class MetricCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly delta = input<number | null>(null);
  readonly deltaSuffix = input<string>('%');
  readonly deltaLabel = input<string>('vs. yesterday');
  readonly hint = input<string>('');
  readonly icon = input<string>('');
  readonly iconBg = input<string>('var(--accent-soft)');

  protected readonly Math = Math;
}
