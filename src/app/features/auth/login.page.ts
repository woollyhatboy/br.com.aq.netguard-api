import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'ng-login',
  standalone: true,
  imports: [FormsModule, ThemeToggleComponent],
  template: `
    <div class="login-shell">
      <aside class="hero">
        <div class="hero-top">
          <div class="brand">
            <div class="logo">
              <svg viewBox="0 0 32 32" width="22" height="22">
                <path fill="var(--accent)" d="M16 2 4 8v8c0 7.4 5.1 13.4 12 14 6.9-.6 12-6.6 12-14V8L16 2z"/>
                <path fill="white" d="m13.5 21-4-4 1.8-1.8 2.2 2.2 6.7-6.7 1.8 1.8z"/>
              </svg>
            </div>
            <span><strong>NetGuard</strong></span>
          </div>
        </div>

        <div class="hero-content fade-in-up">
          <h1>Predict failures <br/>before customers <br/><span class="grad">ever notice.</span></h1>
          <p>Predictive observability for fiber optic networks — risk scores, alerts and recommendations in real time.</p>

          <div class="kpi-cluster">
            <div class="kpi card">
              <div class="kpi-val">98.6%</div>
              <div class="muted">SLA achieved</div>
            </div>
            <div class="kpi card">
              <div class="kpi-val">−42%</div>
              <div class="muted">Detection time</div>
            </div>
            <div class="kpi card">
              <div class="kpi-val">12 cities</div>
              <div class="muted">in operation</div>
            </div>
          </div>
        </div>

        <div class="rings"></div>
      </aside>

      <section class="form-side">
        <div class="form-top">
          <span class="muted">Don't have an account?</span>
          <a href="#" class="link">Request a demo</a>
          <ng-theme-toggle />
        </div>

        <form class="form fade-in-up" (submit)="submit($event)">
          <h2>Welcome back</h2>
          <p class="muted">Sign in to your account to continue.</p>

          <label>
            <span>Email</span>
            <input class="input" type="email" name="email" placeholder="you@company.com"
                   [(ngModel)]="email" required />
          </label>

          <label>
            <span>Password</span>
            <input class="input" type="password" name="password" placeholder="••••••••"
                   [(ngModel)]="password" required />
          </label>

          <div class="row">
            <label class="check"><input type="checkbox" /> Remember me</label>
            <a href="#" class="link">Forgot password</a>
          </div>

          @if (error()) { <div class="err">{{ error() }}</div> }

          <button class="btn btn-primary big" type="submit" [disabled]="loading()">
            @if (loading()) { Signing in... } @else { Sign in }
          </button>

          <div class="hint muted">
            Demo: any email and password works. Suggestion:
            <button type="button" class="link" (click)="fill('fulano.silva@netguard.io')">fulano.silva&#64;netguard.io</button>
          </div>
        </form>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .login-shell { display: grid; grid-template-columns: 1.1fr 1fr; min-height: 100vh; }
    @media (max-width: 980px) { .login-shell { grid-template-columns: 1fr; } .hero { display: none; } }

    .hero {
      position: relative;
      background: linear-gradient(140deg, color-mix(in srgb, var(--accent) 24%, var(--bg-base)) 0%, var(--bg-base) 60%);
      padding: 36px 48px 48px;
      display: flex; flex-direction: column; justify-content: space-between;
      overflow: hidden;
    }
    .hero-top { position: relative; z-index: 1; }
    .brand { display: inline-flex; align-items: center; gap: 12px; }
    .logo { width: 38px; height: 38px; border-radius: 11px; background: var(--accent-soft); display: inline-flex; align-items: center; justify-content: center; }
    .brand strong { font-size: 16px; }

    .hero-content { position: relative; z-index: 1; max-width: 520px; }
    .hero-content h1 { font-size: clamp(34px, 4vw, 50px); line-height: 1.05; letter-spacing: -0.025em; font-weight: 700; margin-bottom: 18px; }
    .grad { background: linear-gradient(90deg, var(--accent), var(--success)); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .hero-content p { font-size: 16px; color: var(--text-secondary); max-width: 420px; line-height: 1.6; }

    .kpi-cluster { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 32px; }
    .kpi { padding: 16px; }
    .kpi-val { font-size: 22px; font-weight: 700; color: var(--accent); margin-bottom: 4px; letter-spacing: -0.01em; }

    .rings {
      position: absolute; right: -160px; bottom: -160px;
      width: 520px; height: 520px;
      background:
        radial-gradient(circle, transparent 38%, var(--accent-soft) 38.5%, transparent 39.5%),
        radial-gradient(circle, transparent 50%, var(--accent-soft) 50.5%, transparent 51.5%),
        radial-gradient(circle, transparent 62%, var(--accent-soft) 62.5%, transparent 63.5%);
      opacity: 0.7;
      animation: fadeIn 1s var(--ease);
    }

    .form-side { display: flex; flex-direction: column; padding: 36px 48px; background: var(--bg-elev-1); }
    @media (max-width: 720px) { .form-side { padding: 22px 18px; } }
    @media (max-width: 480px) {
      .form-side { padding: 18px 14px; }
      .form-top .muted { display: none; }
      .form-top { justify-content: space-between; }
      .form h2 { font-size: 22px; }
    }
    .form-top { display: flex; align-items: center; gap: 12px; justify-content: flex-end; flex-wrap: wrap; }
    .form-top .muted { margin-right: auto; font-size: 13px; }
    .link { color: var(--accent); font-weight: 500; background: transparent; border: none; cursor: pointer; padding: 0; font-size: 13px; }

    .form { max-width: 380px; width: 100%; margin: auto; display: flex; flex-direction: column; gap: 14px; }
    .form h2 { font-size: 26px; }
    .form > p { margin: -8px 0 12px; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500; }
    .row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; }
    .check { display: inline-flex; align-items: center; gap: 8px; font-weight: 400; color: var(--text-secondary); }
    .err { background: var(--danger-soft); color: var(--danger); padding: 10px 12px; border-radius: 8px; font-size: 13px; }
    .big { padding: 12px 16px; font-size: 14px; font-weight: 600; }
    .hint { font-size: 12px; text-align: center; margin-top: 8px; }
  `],
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = 'fulano.silva@netguard.io';
  password = 'demo';

  loading = signal(false);
  error = signal<string | null>(null);

  fill(value: string) { this.email = value; }

  submit(e: Event) {
    e.preventDefault();
    if (!this.email || !this.password) {
      this.error.set('Please fill in your email and password.');
      return;
    }
    this.error.set(null);
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe(user => {
      this.auth.setUser(user);
      this.loading.set(false);
      this.router.navigate(['/app/dashboard']);
    });
  }
}
