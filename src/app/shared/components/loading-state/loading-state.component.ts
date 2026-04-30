import { Component, input } from '@angular/core';

@Component({
  selector: 'ng-loading-state',
  standalone: true,
  template: `
    <div class="skeleton-wrap" [style.--rows]="rows()">
      @for (_ of rowsArr(); track $index) {
        <div class="skel"></div>
      }
    </div>
  `,
  styles: [`
    .skeleton-wrap { display: flex; flex-direction: column; gap: 10px; padding: 8px 0; }
    .skel {
      height: 14px; border-radius: 6px;
      background: linear-gradient(90deg, var(--bg-elev-2) 0%, var(--border) 50%, var(--bg-elev-2) 100%);
      background-size: 800px 100%;
      animation: shimmer 1.4s linear infinite;
    }
    .skel:nth-child(odd) { width: 90%; }
    .skel:nth-child(even) { width: 70%; }
  `],
})
export class LoadingStateComponent {
  readonly rows = input<number>(4);
  protected rowsArr = () => Array.from({ length: this.rows() });
}
