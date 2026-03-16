import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-icon">🐞</span>
        <span class="brand-name">BugTracker <span class="brand-pro">Pro</span></span>
      </div>

      <div class="nav-links">
        <a routerLink="/dashboard" routerLinkActive="active">
          <span class="nav-icon">📊</span> Dashboard
        </a>
        <a routerLink="/bugs" routerLinkActive="active" [routerLinkActiveOptions]="{exact:false}">
          <span class="nav-icon">🐛</span> Bugs
        </a>
        <a routerLink="/projects" routerLinkActive="active">
          <span class="nav-icon">📁</span> Projects
        </a>
        <a *ngIf="auth.getRole() === 'Admin'" routerLink="/users" routerLinkActive="active">
          <span class="nav-icon">👥</span> Users
        </a>
      </div>

      <div class="nav-right">
        <a routerLink="/bugs/create" class="btn-report">
          <span>＋</span> Report Bug
        </a>
        <div class="user-menu">
          <div class="user-avatar" [class]="'avatar-' + auth.getRole().toLowerCase()">
            {{ auth.getUser()?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="user-info">
            <span class="user-name">{{ auth.getUser()?.name }}</span>
            <span class="user-role role-badge" [class]="'role-' + auth.getRole().toLowerCase()">
              {{ auth.getRole() }}
            </span>
          </div>
          <button class="btn-logout" (click)="auth.logout()" title="Logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 1.75rem; height: 60px;
      background: #0f172a;
      border-bottom: 1px solid rgba(255,255,255,0.07);
      position: sticky; top: 0; z-index: 100;
      box-shadow: 0 2px 12px rgba(0,0,0,0.3);
    }
    .nav-brand {
      display: flex; align-items: center; gap: 0.5rem; text-decoration: none;
    }
    .brand-icon { font-size: 1.4rem; }
    .brand-name {
      font-size: 1.1rem; font-weight: 700; color: #f1f5f9; letter-spacing: -0.3px;
    }
    .brand-pro { color: #3b82f6; }
    .nav-links {
      display: flex; align-items: center; gap: 0.25rem;
    }
    .nav-links a {
      display: flex; align-items: center; gap: 0.4rem;
      padding: 0.45rem 0.85rem; border-radius: 7px;
      color: #94a3b8; text-decoration: none;
      font-size: 0.875rem; font-weight: 500;
      transition: all 0.15s ease;
    }
    .nav-links a:hover { color: #f1f5f9; background: rgba(255,255,255,0.06); }
    .nav-links a.active { color: #f1f5f9; background: rgba(59,130,246,0.15); }
    .nav-icon { font-size: 0.9rem; }
    .nav-right { display: flex; align-items: center; gap: 1rem; }
    .btn-report {
      display: flex; align-items: center; gap: 0.35rem;
      background: #3b82f6; color: white;
      padding: 0.45rem 1rem; border-radius: 7px;
      text-decoration: none; font-size: 0.85rem; font-weight: 600;
      transition: background 0.15s;
    }
    .btn-report:hover { background: #2563eb; }
    .user-menu { display: flex; align-items: center; gap: 0.6rem; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.875rem; color: white;
    }
    .avatar-admin { background: linear-gradient(135deg, #f59e0b, #d97706); }
    .avatar-developer { background: linear-gradient(135deg, #3b82f6, #2563eb); }
    .avatar-tester { background: linear-gradient(135deg, #10b981, #059669); }
    .user-info { display: flex; flex-direction: column; }
    .user-name { font-size: 0.82rem; font-weight: 600; color: #e2e8f0; line-height: 1.2; }
    .user-role {
      font-size: 0.65rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.4px; line-height: 1.2;
    }
    .role-admin { color: #fbbf24; }
    .role-developer { color: #60a5fa; }
    .role-tester { color: #34d399; }
    .btn-logout {
      background: transparent; border: 1px solid rgba(255,255,255,0.1);
      color: #64748b; width: 32px; height: 32px; border-radius: 7px;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: all 0.15s;
    }
    .btn-logout:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.08); }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
