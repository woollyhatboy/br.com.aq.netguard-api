import { Component, input } from '@angular/core';

@Component({
  selector: 'ng-page-header',
  standalone: true,
  template: `
    <div class="header fade-in-up">
      <div>
        @if (eyebrow()) { <div class="eyebrow">{{ eyebrow() }}</div> }
        <h1>{{ title() }}</h1>
        @if (subtitle()) { <p class="muted">{{ subtitle() }}</p> }
      </div>
      <div class="actions"><ng-content /></div>
    </div>
  `,
  styles: [`
    .header { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 24px; }
    .eyebrow { font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); font-weight: 600; margin-bottom: 6px; }
    h1 { font-size: 26px; }
    p { margin: 6px 0 0; font-size: 14px; }
    .actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    @media (max-width: 720px) {
      .header { gap: 14px; margin-bottom: 18px; align-items: stretch; }
      h1 { font-size: 21px; }
      p { font-size: 13px; }
      .actions { width: 100%; }
      .actions ::ng-deep .btn { flex: 1; justify-content: center; }
    }
  `],
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly eyebrow = input<string>('');
}
