import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'ng-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="shell">
      <ng-sidebar />
      <div class="main">
        <ng-topbar />
        <main class="content fade-in">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; background: var(--bg-base); }
    .main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .content { flex: 1; padding: 28px 32px 48px; max-width: 1480px; width: 100%; margin: 0 auto; }
    @media (max-width: 900px) { .content { padding: 22px 20px 36px; } }
    @media (max-width: 720px) { .content { padding: 16px 14px 32px; } }
  `],
})
export class ShellComponent {}
