import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-layout">
      <!-- Left Panel -->
      <div class="left-panel">
        <div class="left-content">
          <div class="logo-block">
            <span class="logo-emoji">🐞</span>
            <h1>BugTracker <span>Pro</span></h1>
          </div>
          <p class="tagline">Track, assign, and crush bugs faster than ever. Built for dev teams that care about quality.</p>
          <div class="feature-list">
            <div class="feature-item">
              <span class="feature-icon">⚡</span>
              <span>Real-time bug tracking with priority levels</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🔐</span>
              <span>Role-based access: Admin, Developer, Tester</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">📊</span>
              <span>Dashboard with live statistics & charts</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🖼️</span>
              <span>Screenshot upload & comment threads</span>
            </div>
          </div>
          <div class="demo-creds">
            <span class="demo-label">Demo Login</span>
            <code>admin&#64;bugtracker.com / Admin&#64;123</code>
          </div>
        </div>
      </div>

      <!-- Right Panel -->
      <div class="right-panel">
        <div class="form-card">
          <div class="form-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account</p>
          </div>

          <div class="alert alert-error" *ngIf="error">
            <span>⚠</span> {{ error }}
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <input
              type="email"
              [(ngModel)]="email"
              placeholder="you@company.com"
              class="input"
              (keyup.enter)="login()"
            />
          </div>

          <div class="form-group">
            <label>Password</label>
            <div class="input-wrap">
              <input
                [type]="showPass ? 'text' : 'password'"
                [(ngModel)]="password"
                placeholder="Enter your password"
                class="input"
                (keyup.enter)="login()"
              />
              <button class="toggle-pass" (click)="showPass = !showPass" type="button">
                {{ showPass ? '🙈' : '👁️' }}
              </button>
            </div>
          </div>

          <button class="btn-submit" (click)="login()" [disabled]="loading">
            <span *ngIf="!loading">Sign In →</span>
            <span *ngIf="loading" class="spinner">Signing in…</span>
          </button>

          <p class="switch-link">
            Don't have an account? <a routerLink="/register">Create one</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-layout {
      display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh;
    }
    /* Left */
    .left-panel {
      background: linear-gradient(145deg, #0f172a 0%, #1e3a5f 60%, #0f2d4a 100%);
      display: flex; align-items: center; justify-content: center; padding: 3rem;
      position: relative; overflow: hidden;
    }
    .left-panel::before {
      content: ''; position: absolute; width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%);
      top: -100px; right: -100px; border-radius: 50%;
    }
    .left-panel::after {
      content: ''; position: absolute; width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%);
      bottom: -50px; left: -50px; border-radius: 50%;
    }
    .left-content { position: relative; z-index: 1; max-width: 440px; }
    .logo-block { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.5rem; }
    .logo-emoji { font-size: 2.5rem; }
    .logo-block h1 { font-size: 2rem; font-weight: 800; color: #f1f5f9; letter-spacing: -1px; margin: 0; }
    .logo-block h1 span { color: #3b82f6; }
    .tagline { color: #94a3b8; font-size: 1rem; line-height: 1.6; margin-bottom: 2rem; }
    .feature-list { display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 2.5rem; }
    .feature-item { display: flex; align-items: center; gap: 0.75rem; color: #cbd5e1; font-size: 0.9rem; }
    .feature-icon { font-size: 1.1rem; width: 28px; text-align: center; }
    .demo-creds {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 0.875rem 1.25rem;
      display: flex; align-items: center; gap: 1rem;
    }
    .demo-label {
      font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.5px; color: #3b82f6; white-space: nowrap;
    }
    .demo-creds code { color: #94a3b8; font-size: 0.82rem; }
    /* Right */
    .right-panel {
      background: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 2rem;
    }
    .form-card {
      background: white; border-radius: 16px; padding: 2.5rem;
      width: 100%; max-width: 420px;
      box-shadow: 0 4px 32px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04);
    }
    .form-header { margin-bottom: 2rem; }
    .form-header h2 { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin: 0 0 0.3rem; }
    .form-header p { color: #64748b; margin: 0; }
    .alert { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 9px; margin-bottom: 1.25rem; font-size: 0.875rem; }
    .alert-error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: #374151; margin-bottom: 0.45rem; }
    .input {
      width: 100%; padding: 0.7rem 1rem; border: 1.5px solid #e2e8f0;
      border-radius: 9px; font-size: 0.9rem; outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
      font-family: inherit; color: #0f172a; background: #fafafa;
    }
    .input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); background: white; }
    .input-wrap { position: relative; }
    .input-wrap .input { padding-right: 2.75rem; }
    .toggle-pass {
      position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; font-size: 1rem; line-height: 1;
    }
    .btn-submit {
      width: 100%; padding: 0.8rem; margin-top: 0.5rem;
      background: #1e293b; color: white; border: none; border-radius: 9px;
      font-size: 0.95rem; font-weight: 700; cursor: pointer;
      transition: background 0.15s, transform 0.1s;
    }
    .btn-submit:hover:not(:disabled) { background: #0f172a; transform: translateY(-1px); }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner { display: inline-block; }
    .switch-link { text-align: center; margin-top: 1.5rem; color: #64748b; font-size: 0.875rem; }
    .switch-link a { color: #3b82f6; text-decoration: none; font-weight: 600; }
    .switch-link a:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';
  showPass = false;

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn()) this.router.navigate(['/dashboard']);
  }

  login() {
    if (!this.email || !this.password) { this.error = 'Please fill in all fields'; return; }
    this.loading = true; this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => { this.auth.saveUser(res); this.router.navigate(['/dashboard']); },
      error: () => { this.error = 'Invalid email or password'; this.loading = false; }
    });
  }
}
