import { Component, inject } from '@angular/core';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'ng-theme-toggle',
  standalone: true,
  template: `
    <button class="toggle" type="button" (click)="theme.toggle()" [attr.aria-label]="'Toggle theme'">
      <span class="track" [class.dark]="theme.theme() === 'dark'">
        <span class="thumb">
          @if (theme.theme() === 'dark') {
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
          } @else {
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
          }
        </span>
      </span>
    </button>
  `,
  styles: [`
    :host { display: inline-flex; }
    .toggle { background: transparent; border: none; padding: 0; }
    .track {
      width: 52px; height: 28px; border-radius: 999px;
      background: var(--bg-elev-2);
      border: 1px solid var(--border);
      position: relative; display: inline-flex; align-items: center;
      transition: background var(--dur-med) var(--ease);
    }
    .thumb {
      position: absolute; top: 2px; left: 2px;
      width: 22px; height: 22px; border-radius: 50%;
      background: var(--bg-elev-1);
      border: 1px solid var(--border);
      display: inline-flex; align-items: center; justify-content: center;
      color: var(--accent);
      box-shadow: var(--shadow-sm);
      transition: transform var(--dur-med) var(--ease);
    }
    .track.dark .thumb { transform: translateX(24px); }
  `],
})
export class ThemeToggleComponent {
  readonly theme = inject(ThemeService);
}
