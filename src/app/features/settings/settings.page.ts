import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { UserRole } from '../../core/models';
import { MOCK_USERS } from '../../mock/mock-data';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'ng-settings',
  standalone: true,
  imports: [PageHeaderComponent, ThemeToggleComponent, StatusBadgeComponent],
  template: `
    <ng-page-header
      eyebrow="Account"
      title="Settings"
      subtitle="Visual preferences, user information and simulated role.">
    </ng-page-header>

    <section class="grid stagger">
      <div class="card panel">
        <h2>Appearance</h2>
        <p class="muted">Switch between light and dark mode. Your choice is saved in the browser.</p>
        <div class="row">
          <div>
            <strong>{{ theme.theme() === 'dark' ? 'Dark' : 'Light' }} theme</strong>
            <small class="muted">{{ theme.theme() === 'dark' ? 'Reduces eye strain at night.' : 'Clean and bright visualization.' }}</small>
          </div>
          <ng-theme-toggle />
        </div>
      </div>

      <div class="card panel">
        <h2>Profile</h2>
        @if (auth.currentUser(); as u) {
          <div class="profile">
            <span class="avatar" [style.background]="u.avatarColor || 'var(--accent)'">{{ initials(u.fullName) }}</span>
            <div class="info">
              <strong>{{ u.fullName }}</strong>
              <small class="muted">{{ u.email }} · &#64;{{ u.userName }}</small>
            </div>
          </div>
        }
      </div>

      <div class="card panel">
        <h2>Simulated role</h2>
        <p class="muted">Switch roles to see how each profile experiences the product.</p>
        <div class="roles">
          @for (r of roles; track r) {
            <button class="role-btn" [class.active]="auth.role() === r" (click)="auth.switchRole(r)">
              <strong>{{ r }}</strong>
              <small>{{ describe(r) }}</small>
            </button>
          }
        </div>
      </div>

      <div class="card panel">
        <h2>Mock users</h2>
        <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            @for (u of users; track u.id) {
              <tr>
                <td><strong>{{ u.fullName }}</strong></td>
                <td class="muted">{{ u.email }}</td>
                <td><span class="role-pill">{{ u.role }}</span></td>
                <td><ng-status-badge [kind]="u.isActive ? 'Stable' : 'Critical'" [label]="u.isActive ? 'Active' : 'Inactive'" /></td>
              </tr>
            }
          </tbody>
        </table>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    @media (max-width: 980px) { .grid { grid-template-columns: 1fr; } }
    .panel { padding: 22px; }
    h2 { margin-bottom: 4px; }
    p { margin: 0 0 16px; font-size: 13px; }
    .row { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; }
    .row strong { display: block; }
    .row small { font-size: 12px; }
    .profile { display: flex; align-items: center; gap: 14px; }
    .avatar { width: 52px; height: 52px; border-radius: 14px; color: white; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; }
    .info strong { display: block; font-size: 14px; }
    .info small { font-size: 12px; }
    .roles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .role-btn { padding: 14px; border-radius: var(--r-md); background: var(--bg-elev-2); border: 1px solid var(--border); text-align: left; transition: all var(--dur-fast) var(--ease); color: var(--text-primary); }
    .role-btn:hover { border-color: var(--accent); }
    .role-btn.active { background: var(--accent-soft); border-color: var(--accent); }
    .role-btn strong { display: block; margin-bottom: 4px; font-size: 13px; }
    .role-btn small { font-size: 11px; color: var(--text-muted); }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; border-collapse: collapse; min-width: 480px; }
    th, td { padding: 10px 8px; text-align: left; font-size: 13px; border-bottom: 1px solid var(--border); }
    th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
    tr:last-child td { border-bottom: none; }
    .role-pill { font-size: 11px; padding: 3px 8px; background: var(--accent-soft); color: var(--accent); border-radius: var(--r-pill); font-weight: 600; }

    @media (max-width: 720px) {
      .panel { padding: 16px; }
      .roles { grid-template-columns: 1fr; }
      .row { flex-direction: column; align-items: flex-start; gap: 10px; }
      .profile { flex-direction: row; }
    }
  `],
})
export class SettingsPage {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  protected readonly roles: UserRole[] = ['Admin', 'Manager', 'Operator'];
  protected readonly users = MOCK_USERS;

  initials(name: string) { return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase(); }
  describe(r: UserRole): string {
    return r === 'Admin' ? 'Full access' : r === 'Manager' ? 'Dashboard, regions & alerts' : 'Regions, equipment & alerts';
  }
}
