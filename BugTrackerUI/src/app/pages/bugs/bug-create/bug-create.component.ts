import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BugService } from '../../../core/services/bug.service';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { NavbarComponent } from '../../../shared/navbar/navbar.component';
import { Project, User } from '../../../models/models';

@Component({
  selector: 'app-bug-create',
  standalone: true,
  imports: [FormsModule, CommonModule, NavbarComponent, RouterLink],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <div class="breadcrumb">
        <a routerLink="/bugs">Bugs</a> <span>/</span> <span>Report New Bug</span>
      </div>

      <div class="layout">
        <!-- Form -->
        <div class="form-card">
          <div class="form-header">
            <span class="form-icon">🐛</span>
            <div>
              <h1>Report a Bug</h1>
              <p>Provide as much detail as possible to help developers fix it fast.</p>
            </div>
          </div>

          <div class="alert-success" *ngIf="success">
            ✅ Bug reported successfully! Redirecting to bug list…
          </div>
          <div class="alert-error" *ngIf="error">⚠ {{ error }}</div>

          <div class="form-group">
            <label>Bug Title <span class="required">*</span></label>
            <input [(ngModel)]="form.title" placeholder="e.g. Login button not responding on mobile" class="input" />
          </div>

          <div class="form-group">
            <label>Description <span class="required">*</span></label>
            <textarea
              [(ngModel)]="form.description"
              placeholder="Steps to reproduce:&#10;1. Go to login page&#10;2. Click login on mobile&#10;3. Nothing happens&#10;&#10;Expected: User should be logged in&#10;Actual: Nothing happens"
              class="textarea"
              rows="6"
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Project <span class="required">*</span></label>
              <select [(ngModel)]="form.projectId" class="select">
                <option value="">— Select Project —</option>
                <option *ngFor="let p of projects" [value]="p.projectId">{{ p.projectName }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Priority</label>
              <div class="priority-selector">
                <div
                  *ngFor="let p of priorities"
                  class="priority-option"
                  [class.selected]="form.priority === p.value"
                  [class]="'priority-option ' + p.cls + (form.priority === p.value ? ' selected' : '')"
                  (click)="form.priority = p.value"
                >
                  {{ p.icon }} {{ p.value }}
                </div>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Assign To (Optional)</label>
            <select [(ngModel)]="form.assignedTo" class="select">
              <option [value]="undefined">— Unassigned —</option>
              <option *ngFor="let u of developers" [value]="u.userId">{{ u.name }} ({{ u.role }})</option>
            </select>
          </div>

          <div class="form-actions">
            <a routerLink="/bugs" class="btn-cancel">Cancel</a>
            <button class="btn-submit" (click)="submit()" [disabled]="loading">
              {{ loading ? 'Submitting…' : '🐛 Submit Bug Report' }}
            </button>
          </div>
        </div>

        <!-- Tips Sidebar -->
        <div class="tips-card">
          <h3>💡 Tips for a good bug report</h3>
          <div class="tip">
            <span class="tip-num">1</span>
            <div>
              <strong>Be specific</strong>
              <p>Include exact steps to reproduce the issue.</p>
            </div>
          </div>
          <div class="tip">
            <span class="tip-num">2</span>
            <div>
              <strong>Expected vs Actual</strong>
              <p>Describe what should happen and what actually happens.</p>
            </div>
          </div>
          <div class="tip">
            <span class="tip-num">3</span>
            <div>
              <strong>Priority guide</strong>
              <ul class="priority-guide">
                <li><span class="badge priority-critical">Critical</span> System crash, data loss</li>
                <li><span class="badge priority-high">High</span> Major feature broken</li>
                <li><span class="badge priority-medium">Medium</span> Feature partially broken</li>
                <li><span class="badge priority-low">Low</span> Minor cosmetic issues</li>
              </ul>
            </div>
          </div>
          <div class="tip">
            <span class="tip-num">4</span>
            <div>
              <strong>Add a screenshot</strong>
              <p>You can upload screenshots on the bug detail page after submission.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; max-width: 1100px; margin: 0 auto; }
    .breadcrumb { display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; color: #94a3b8; margin-bottom: 1.5rem; }
    .breadcrumb a { color: #3b82f6; text-decoration: none; font-weight: 600; }
    .breadcrumb span { color: #cbd5e1; }
    .layout { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; align-items: start; }
    .form-card { background: white; border-radius: 14px; padding: 2rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); border: 1px solid #f1f5f9; }
    .form-header { display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9; }
    .form-icon { font-size: 2rem; }
    h1 { font-size: 1.35rem; font-weight: 800; color: #0f172a; margin: 0 0 0.25rem; }
    .form-header p { color: #64748b; margin: 0; font-size: 0.875rem; }
    .alert-success { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; padding: 0.75rem 1rem; border-radius: 9px; margin-bottom: 1.25rem; font-size: 0.875rem; font-weight: 500; }
    .alert-error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; padding: 0.75rem 1rem; border-radius: 9px; margin-bottom: 1.25rem; font-size: 0.875rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: #374151; margin-bottom: 0.45rem; }
    .required { color: #ef4444; }
    .input, .select {
      width: 100%; padding: 0.7rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 9px;
      font-size: 0.9rem; outline: none; font-family: inherit; background: #fafafa; transition: border-color 0.15s;
    }
    .input:focus, .select:focus { border-color: #3b82f6; background: white; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
    .textarea {
      width: 100%; padding: 0.7rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 9px;
      font-size: 0.875rem; outline: none; font-family: inherit; resize: vertical; background: #fafafa;
      line-height: 1.6; transition: border-color 0.15s;
    }
    .textarea:focus { border-color: #3b82f6; background: white; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
    .priority-selector { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .priority-option {
      padding: 0.4rem 0.875rem; border-radius: 20px; cursor: pointer; font-size: 0.8rem; font-weight: 600;
      border: 1.5px solid transparent; transition: all 0.15s; opacity: 0.6;
    }
    .priority-option:hover { opacity: 0.9; }
    .priority-option.selected { opacity: 1; border-color: currentColor; transform: scale(1.05); }
    .priority-option.priority-critical-opt { background: #fee2e2; color: #dc2626; }
    .priority-option.priority-high-opt { background: #fef3c7; color: #d97706; }
    .priority-option.priority-medium-opt { background: #dbeafe; color: #2563eb; }
    .priority-option.priority-low-opt { background: #dcfce7; color: #16a34a; }
    .form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid #f1f5f9; }
    .btn-cancel { padding: 0.7rem 1.25rem; border: 1.5px solid #e2e8f0; border-radius: 9px; color: #64748b; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .btn-submit { padding: 0.7rem 1.5rem; background: #1e293b; color: white; border: none; border-radius: 9px; font-weight: 700; font-size: 0.9rem; cursor: pointer; font-family: inherit; }
    .btn-submit:hover:not(:disabled) { background: #0f172a; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    /* Tips */
    .tips-card { background: white; border-radius: 14px; padding: 1.5rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); border: 1px solid #f1f5f9; }
    .tips-card h3 { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0 0 1.25rem; }
    .tip { display: flex; gap: 0.75rem; margin-bottom: 1.1rem; }
    .tip-num { width: 22px; height: 22px; background: #1e293b; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px; }
    .tip strong { display: block; font-size: 0.82rem; color: #0f172a; margin-bottom: 0.2rem; }
    .tip p { color: #64748b; font-size: 0.78rem; margin: 0; line-height: 1.5; }
    .priority-guide { list-style: none; padding: 0; margin: 0.4rem 0 0; display: flex; flex-direction: column; gap: 0.4rem; }
    .priority-guide li { display: flex; align-items: center; gap: 0.5rem; color: #64748b; font-size: 0.78rem; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
  `]
})
export class BugCreateComponent implements OnInit {
  form = { title: '', description: '', priority: 'Medium', projectId: '' as any, assignedTo: undefined as number | undefined };
  projects: Project[] = [];
  developers: User[] = [];
  loading = false; success = false; error = '';

  priorities = [
    { value: 'Critical', icon: '🚨', cls: 'priority-critical-opt' },
    { value: 'High',     icon: '🔴', cls: 'priority-high-opt' },
    { value: 'Medium',   icon: '🟡', cls: 'priority-medium-opt' },
    { value: 'Low',      icon: '🟢', cls: 'priority-low-opt' }
  ];

  constructor(
    private bugService: BugService,
    private projectService: ProjectService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit() {
    this.projectService.getProjects().subscribe(p => this.projects = p);
    this.userService.getDevelopers().subscribe(u => this.developers = u);
  }

  submit() {
    if (!this.form.title.trim()) { this.error = 'Title is required'; return; }
    if (!this.form.projectId) { this.error = 'Please select a project'; return; }
    this.loading = true; this.error = '';
    this.bugService.createBug({
      title: this.form.title,
      description: this.form.description,
      priority: this.form.priority,
      projectId: +this.form.projectId,
      assignedTo: this.form.assignedTo
    }).subscribe({
      next: () => {
        this.success = true;
        setTimeout(() => this.router.navigate(['/bugs']), 1500);
      },
      error: () => { this.error = 'Failed to create bug. Try again.'; this.loading = false; }
    });
  }
}
