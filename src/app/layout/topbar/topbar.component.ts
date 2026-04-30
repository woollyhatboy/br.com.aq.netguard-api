import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'ng-topbar',
  standalone: true,
  imports: [ThemeToggleComponent],
  template: `
    <header class="topbar">
      <div class="search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="bare" type="search" placeholder="Search regions, alerts, equipment..." />
      </div>

      <div class="right">
        <button class="icon-btn" type="button" aria-label="Notifications">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 5 3 6 3 6H3s3-1 3-6"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>
          <span class="dot"></span>
        </button>

        <ng-theme-toggle />

        <button class="user" type="button" (click)="menuOpen.set(!menuOpen())">
          <span class="avatar" [style.background]="auth.currentUser()?.avatarColor || 'var(--accent)'">
            {{ initials() }}
          </span>
          <span class="meta">
            <strong>{{ auth.currentUser()?.fullName || 'Guest' }}</strong>
            <small class="muted">{{ auth.role() }}</small>
          </span>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </button>

        @if (menuOpen()) {
          <div class="menu card fade-in-up">
            <button class="menu-item" type="button" (click)="logout()">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              Sign out
            </button>
          </div>
        }
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      position: sticky; top: 0; z-index: 10;
      display: flex; align-items: center; justify-content: space-between;
      gap: 24px;
      padding: 14px 28px;
      background: var(--bg-glass);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
    }
    .search {
      flex: 1; max-width: 480px;
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px;
      background: var(--bg-elev-2);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      color: var(--text-muted);
      transition: border-color var(--dur-fast) var(--ease);
    }
    .search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
    .bare { flex: 1; background: transparent; border: none; outline: none; color: var(--text-primary); font-size: 14px; }
    .right { position: relative; display: flex; align-items: center; gap: 12px; }
    .icon-btn { position: relative; width: 38px; height: 38px; border-radius: 10px; background: var(--bg-elev-2); border: 1px solid var(--border); display: inline-flex; align-items: center; justify-content: center; color: var(--text-secondary); }
    .icon-btn:hover { color: var(--accent); border-color: var(--accent); }
    .icon-btn .dot { position: absolute; top: 8px; right: 9px; width: 8px; height: 8px; background: var(--danger); border-radius: 50%; box-shadow: 0 0 0 2px var(--bg-elev-2); animation: pulseRing 2s var(--ease) infinite; }
    .user { display: flex; align-items: center; gap: 10px; padding: 6px 12px 6px 6px; border-radius: 12px; background: var(--bg-elev-2); border: 1px solid var(--border); color: var(--text-primary); }
    .user:hover { border-color: var(--accent); }
    .avatar { width: 32px; height: 32px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
    .meta { display: flex; flex-direction: column; line-height: 1.1; text-align: left; }
    .meta strong { font-size: 13px; }
    .meta small { font-size: 11px; }
    .menu { position: absolute; right: 0; top: calc(100% + 8px); min-width: 180px; padding: 6px; }
    .menu-item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; background: transparent; border: none; color: var(--text-primary); font-size: 13px; }
    .menu-item:hover { background: var(--accent-soft); color: var(--accent); }
    @media (max-width: 720px) { .meta { display: none; } }
  `],
})
export class TopbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);

  initials(): string {
    const name = this.auth.currentUser()?.fullName ?? 'NG';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
