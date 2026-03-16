import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-layout">
      <div class="left-panel">
        <div class="left-content">
          <span class="logo-emoji">🐞</span>
          <h1>Join BugTracker <span>Pro</span></h1>
          <p>Create your account and start tracking bugs with your team today.</p>
          <div class="roles-info">
            <div class="role-card">
              <span>👨‍💻</span>
              <div>
                <strong>Developer</strong>
                <small>Fix assigned bugs, update status, add comments</small>
              </div>
            </div>
            <div class="role-card">
              <span>🧪</span>
              <div>
                <strong>Tester</strong>
                <small>Report bugs, upload screenshots, track progress</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="right-panel">
        <div class="form-card">
          <div class="form-header">
            <h2>Create Account</h2>
            <p>Fill in your details below</p>
          </div>

          <div class="alert alert-error" *ngIf="error"><span>⚠</span> {{ error }}</div>
          <div class="alert alert-success" *ngIf="success">
            <span>✅</span> Account created! <a routerLink="/login">Sign in now →</a>
          </div>

          <div class="form-group">
            <label>Full Name</label>
            <input [(ngModel)]="form.name" placeholder="John Doe" class="input" />
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" [(ngModel)]="form.email" placeholder="john@company.com" class="input" />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="form.password" placeholder="Min. 6 characters" class="input" />
          </div>
          <div class="form-group">
            <label>Role</label>
            <div class="role-select">
              <div class="role-option" [class.selected]="form.role === 'Developer'" (click)="form.role = 'Developer'">
                <span>👨‍💻</span>
                <div>
                  <strong>Developer</strong>
                  <small>Fix & resolve bugs</small>
                </div>
                <span class="check" *ngIf="form.role === 'Developer'">✓</span>
              </div>
              <div class="role-option" [class.selected]="form.role === 'Tester'" (click)="form.role = 'Tester'">
                <span>🧪</span>
                <div>
                  <strong>Tester</strong>
                  <small>Report & verify bugs</small>
                </div>
                <span class="check" *ngIf="form.role === 'Tester'">✓</span>
              </div>
            </div>
          </div>

          <button class="btn-submit" (click)="register()" [disabled]="loading || success">
            {{ loading ? 'Creating account…' : 'Create Account →' }}
          </button>
          <p class="switch-link">Already have an account? <a routerLink="/login">Sign In</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-layout { display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh; }
    .left-panel {
      background: linear-gradient(145deg, #0f172a 0%, #1e3a5f 60%, #0f2d4a 100%);
      display: flex; align-items: center; justify-content: center; padding: 3rem;
    }
    .left-content { max-width: 400px; }
    .logo-emoji { font-size: 2.5rem; display: block; margin-bottom: 1rem; }
    h1 { font-size: 2rem; font-weight: 800; color: #f1f5f9; margin: 0 0 1rem; letter-spacing: -0.5px; }
    h1 span { color: #3b82f6; }
    .left-content > p { color: #94a3b8; margin-bottom: 2rem; line-height: 1.6; }
    .roles-info { display: flex; flex-direction: column; gap: 1rem; }
    .role-card {
      display: flex; align-items: flex-start; gap: 0.75rem;
      background: rgba(255,255,255,0.05); border-radius: 10px; padding: 1rem;
      border: 1px solid rgba(255,255,255,0.08);
    }
    .role-card span { font-size: 1.5rem; }
    .role-card strong { display: block; color: #e2e8f0; font-size: 0.9rem; }
    .role-card small { color: #64748b; font-size: 0.8rem; }
    .right-panel { background: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    .form-card {
      background: white; border-radius: 16px; padding: 2.5rem;
      width: 100%; max-width: 440px;
      box-shadow: 0 4px 32px rgba(0,0,0,0.08);
    }
    .form-header { margin-bottom: 1.75rem; }
    .form-header h2 { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin: 0 0 0.3rem; }
    .form-header p { color: #64748b; margin: 0; }
    .alert { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 9px; margin-bottom: 1.25rem; font-size: 0.875rem; }
    .alert-error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
    .alert-success { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
    .alert-success a { color: #16a34a; font-weight: 600; }
    .form-group { margin-bottom: 1.1rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: #374151; margin-bottom: 0.45rem; }
    .input {
      width: 100%; padding: 0.7rem 1rem; border: 1.5px solid #e2e8f0;
      border-radius: 9px; font-size: 0.9rem; outline: none; font-family: inherit;
      transition: border-color 0.15s, box-shadow 0.15s; background: #fafafa;
    }
    .input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); background: white; }
    .role-select { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .role-option {
      border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 0.875rem;
      cursor: pointer; display: flex; align-items: center; gap: 0.6rem;
      transition: all 0.15s; position: relative; font-size: 0.9rem;
    }
    .role-option:hover { border-color: #93c5fd; background: #eff6ff; }
    .role-option.selected { border-color: #3b82f6; background: #eff6ff; }
    .role-option span:first-child { font-size: 1.4rem; }
    .role-option strong { display: block; font-size: 0.82rem; color: #0f172a; }
    .role-option small { font-size: 0.72rem; color: #64748b; }
    .check { margin-left: auto; color: #3b82f6; font-weight: 700; }
    .btn-submit {
      width: 100%; padding: 0.8rem; margin-top: 0.5rem;
      background: #1e293b; color: white; border: none; border-radius: 9px;
      font-size: 0.95rem; font-weight: 700; cursor: pointer; transition: background 0.15s;
    }
    .btn-submit:hover:not(:disabled) { background: #0f172a; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    .switch-link { text-align: center; margin-top: 1.25rem; color: #64748b; font-size: 0.875rem; }
    .switch-link a { color: #3b82f6; text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent {
  form = { name: '', email: '', password: '', role: 'Developer' };
  loading = false; error = ''; success = false;

  constructor(private auth: AuthService, private router: Router) {}

  register() {
    if (!this.form.name || !this.form.email || !this.form.password) {
      this.error = 'Please fill in all fields'; return;
    }
    this.loading = true; this.error = '';
    this.auth.register(this.form).subscribe({
      next: () => { this.success = true; this.loading = false; },
      error: (e) => { this.error = e.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}
