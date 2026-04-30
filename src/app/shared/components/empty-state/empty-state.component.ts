import { Component, input } from '@angular/core';

@Component({
  selector: 'ng-empty-state',
  standalone: true,
  template: `
    <div class="empty fade-in">
      <div class="art">
        <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="32" cy="32" r="22" stroke-dasharray="4 6" opacity=".5" />
          <path d="M22 32h20M32 22v20" opacity=".4"/>
        </svg>
      </div>
      <h3>{{ title() }}</h3>
      @if (subtitle()) { <p class="muted">{{ subtitle() }}</p> }
    </div>
  `,
  styles: [`
    .empty { text-align: center; padding: 48px 24px; color: var(--text-muted); }
    .art { display: inline-flex; padding: 16px; border-radius: 50%; background: var(--bg-elev-2); margin-bottom: 16px; color: var(--accent); }
    h3 { color: var(--text-primary); margin-bottom: 6px; }
    p { margin: 0; font-size: 13px; max-width: 360px; margin-inline: auto; }
  `],
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
