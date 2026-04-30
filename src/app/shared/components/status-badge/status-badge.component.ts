import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'ng-status-badge',
  standalone: true,
  template: `
    <span class="badge" [attr.data-level]="kind()">
      <span class="dot"></span>
      <span class="label">{{ label() ?? kind() }}</span>
    </span>
  `,
  styles: [`
    :host { display: inline-flex; }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 10px;
      border-radius: var(--r-pill);
      font-size: 12px; font-weight: 600;
      letter-spacing: 0.01em;
      border: 1px solid transparent;
    }
    .dot { width: 6px; height: 6px; border-radius: 50%; }
    [data-level='Stable'],[data-level='Online']    { background: var(--success-soft); color: var(--success); }
    [data-level='Stable'] .dot,[data-level='Online'] .dot { background: var(--success); box-shadow: 0 0 0 3px var(--success-soft); }
    [data-level='Warning'],[data-level='Degraded'] { background: var(--warning-soft); color: var(--warning); }
    [data-level='Warning'] .dot,[data-level='Degraded'] .dot { background: var(--warning); }
    [data-level='Critical'],[data-level='Offline'] { background: var(--danger-soft); color: var(--danger); animation: pulseRing 2.4s var(--ease) infinite; }
    [data-level='Critical'] .dot,[data-level='Offline'] .dot { background: var(--danger); }
  `],
})
export class StatusBadgeComponent {
  readonly kind = input.required<string>();
  readonly label = input<string>();
}
