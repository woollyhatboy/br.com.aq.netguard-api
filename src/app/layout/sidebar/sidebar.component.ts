import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserRole } from '../../core/models';

interface NavItem { label: string; path: string; icon: string; roles: UserRole[]; }

@Component({
  selector: 'ng-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <div class="logo">
          <svg viewBox="0 0 32 32" width="22" height="22">
            <path fill="var(--accent)" d="M16 2 4 8v8c0 7.4 5.1 13.4 12 14 6.9-.6 12-6.6 12-14V8L16 2z"/>
            <path fill="white" d="m13.5 21-4-4 1.8-1.8 2.2 2.2 6.7-6.7 1.8 1.8z"/>
          </svg>
        </div>
        <div class="brand-text">
          <strong>NetGuard</strong>
          <small>Predictive Ops</small>
        </div>
      </div>

      <nav>
        <div class="section-label">Operations</div>
        <ul>
          @for (item of visible(); track item.path) {
            <li>
              <a [routerLink]="['/app', item.path]" routerLinkActive="active" class="nav-link">
                <span class="ico" [innerHTML]="item.icon"></span>
                <span>{{ item.label }}</span>
              </a>
            </li>
          }
        </ul>
      </nav>

      <div class="footer card">
        <div class="role-pill">{{ auth.role() }}</div>
        <small class="muted">Simulated session</small>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: sticky; top: 0;
      width: 248px; height: 100vh;
      background: var(--bg-elev-1);
      border-right: 1px solid var(--border);
      padding: 22px 16px;
      display: flex; flex-direction: column; gap: 22px;
    }
    .brand { display: flex; align-items: center; gap: 12px; padding: 4px 8px; }
    .logo { width: 38px; height: 38px; border-radius: 11px; background: var(--accent-soft); display: inline-flex; align-items: center; justify-content: center; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-text strong { font-size: 15px; letter-spacing: -0.01em; }
    .brand-text small { font-size: 11px; color: var(--text-muted); }
    nav { flex: 1; }
    .section-label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; padding: 0 8px 8px; }
    ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
    .nav-link {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      color: var(--text-secondary);
      font-size: 14px; font-weight: 500;
      transition: all var(--dur-fast) var(--ease);
    }
    .nav-link:hover { background: var(--bg-elev-2); color: var(--text-primary); }
    .nav-link.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
    .ico { width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; }
    .ico ::ng-deep svg { stroke: currentColor; fill: none; stroke-width: 1.8; }
    .footer { padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; }
    .role-pill { font-weight: 600; font-size: 12px; color: var(--accent); text-transform: uppercase; letter-spacing: 0.06em; }
    @media (max-width: 900px) {
      .sidebar { width: 72px; padding: 18px 8px; }
      .brand-text, .section-label, .nav-link span:last-child, .footer { display: none; }
      .nav-link { justify-content: center; }
    }
  `],
})
export class SidebarComponent {
  readonly auth = inject(AuthService);

  private readonly items: NavItem[] = [
    { label: 'Dashboard',   path: 'dashboard',  icon: ICON.dashboard, roles: ['Admin', 'Manager'] },
    { label: 'Regions',     path: 'regions',    icon: ICON.map,       roles: ['Admin', 'Manager', 'Operator'] },
    { label: 'Alerts',      path: 'alerts',     icon: ICON.bell,      roles: ['Admin', 'Manager', 'Operator'] },
    { label: 'Equipment',   path: 'equipments', icon: ICON.cpu,       roles: ['Admin', 'Operator'] },
    { label: 'Settings',    path: 'settings',   icon: ICON.gear,      roles: ['Admin'] },
  ];

  readonly visible = computed(() => {
    const role = this.auth.role();
    if (!role) return [];
    return this.items.filter(i => i.roles.includes(role));
  });
}

const ICON = {
  dashboard: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>`,
  map: `<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>`,
  bell: `<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 5 3 6 3 6H3s3-1 3-6"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>`,
  cpu: `<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>`,
  gear: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,
};
