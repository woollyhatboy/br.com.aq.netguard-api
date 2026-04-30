import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'ng-line-chart',
  standalone: true,
  template: `
    <svg [attr.viewBox]="viewBox()" preserveAspectRatio="none" class="chart">
      <defs>
        <linearGradient [attr.id]="gradId()" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   [attr.stop-color]="color()" stop-opacity="0.32" />
          <stop offset="100%" [attr.stop-color]="color()" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- grid -->
      @for (g of gridLines(); track g) {
        <line [attr.x1]="0" [attr.x2]="width()" [attr.y1]="g" [attr.y2]="g" class="grid" />
      }

      <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradId() + ')'" />
      <path [attr.d]="linePath()" [attr.stroke]="color()" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />

      @for (p of points(); track $index) {
        <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3" [attr.fill]="color()" class="dot" />
      }
    </svg>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    .chart { width: 100%; height: 200px; display: block; }
    .grid { stroke: var(--grid-line); stroke-width: 1; }
    .dot { opacity: 0; transition: opacity var(--dur-fast) var(--ease); }
    :host(:hover) .dot { opacity: 1; }
  `],
})
export class LineChartComponent {
  readonly data = input.required<number[]>();
  readonly color = input<string>('var(--accent)');
  readonly height = input<number>(200);

  private readonly W = 600;
  protected readonly width = () => this.W;
  protected readonly viewBox = () => `0 0 ${this.W} ${this.height()}`;
  protected readonly gradId = () => 'grad-' + Math.random().toString(36).slice(2, 8);

  protected readonly points = computed(() => {
    const d = this.data();
    if (!d.length) return [];
    const max = Math.max(100, ...d);
    const min = Math.min(0, ...d);
    const range = max - min || 1;
    const stepX = this.W / Math.max(1, d.length - 1);
    const padTop = 12, padBottom = 14;
    const usable = this.height() - padTop - padBottom;
    return d.map((v, i) => ({
      x: i * stepX,
      y: padTop + (1 - (v - min) / range) * usable,
    }));
  });

  protected readonly linePath = computed(() => {
    const pts = this.points();
    if (!pts.length) return '';
    return pts.reduce((acc, p, i) => acc + (i === 0 ? `M${p.x},${p.y}` : ` L${p.x},${p.y}`), '');
  });

  protected readonly areaPath = computed(() => {
    const pts = this.points();
    if (!pts.length) return '';
    const last = pts[pts.length - 1];
    const first = pts[0];
    return this.linePath() + ` L${last.x},${this.height()} L${first.x},${this.height()} Z`;
  });

  protected readonly gridLines = computed(() => {
    const h = this.height();
    return [0.2, 0.5, 0.8].map(p => Math.round(p * h));
  });
}
