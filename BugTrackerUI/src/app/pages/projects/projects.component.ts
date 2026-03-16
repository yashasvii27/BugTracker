import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { Project } from '../../models/models';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Projects <span class="count-badge">{{ projects.length }}</span></h1>
          <p class="subtitle">Manage your software projects</p>
        </div>
        <button *ngIf="auth.getRole() === 'Admin'" class="btn-primary" (click)="showForm = !showForm">
          {{ showForm ? '✕ Cancel' : '＋ New Project' }}
        </button>
      </div>

      <!-- Edit Form -->
      <div class="create-form" *ngIf="editingProject" style="border-color:#fbbf24;background:#fffbeb">
        <h3>✏️ Edit Project</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Project Name *</label>
            <input [(ngModel)]="editData.projectName" class="input" />
          </div>
          <div class="form-group flex-2">
            <label>Description</label>
            <input [(ngModel)]="editData.description" class="input" />
          </div>
          <div class="form-group form-group-btn">
            <label>&nbsp;</label>
            <div style="display:flex;gap:0.4rem">
              <button class="btn-create" style="background:#f59e0b" (click)="saveEdit()" [disabled]="saving">{{ saving ? 'Saving…' : '✅ Save' }}</button>
              <button class="btn-create" style="background:#94a3b8" (click)="cancelEdit()">✕</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Create Form -->
      <div class="create-form" *ngIf="showForm">
        <h3>Create New Project</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Project Name *</label>
            <input [(ngModel)]="newProject.projectName" placeholder="e.g. E-Commerce App" class="input" />
          </div>
          <div class="form-group flex-2">
            <label>Description</label>
            <input [(ngModel)]="newProject.description" placeholder="Brief description of the project" class="input" />
          </div>
          <div class="form-group form-group-btn">
            <label>&nbsp;</label>
            <button class="btn-create" (click)="create()" [disabled]="!newProject.projectName.trim() || creating">
              {{ creating ? 'Creating…' : 'Create Project' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Projects Grid -->
      <div class="projects-grid" *ngIf="projects.length; else emptyState">
        <div class="project-card" *ngFor="let p of projects; let i = index">
          <div class="project-card-top" [style.background]="colors[i % colors.length]">
            <span class="project-emoji">📁</span>
          </div>
          <div class="project-card-body">
            <div class="project-id">Project #{{ p.projectId }}</div>
            <h3>{{ p.projectName }}</h3>
            <p>{{ p.description || 'No description provided.' }}</p>
            <div class="project-footer">
              <span class="created-date">📅 {{ p.createdDate | date:'MMM d, y' }}</span>
              <div class="action-btns" *ngIf="auth.getRole() === 'Admin'">
                <button class="btn-edit" (click)="startEdit(p)">✏️ Edit</button>
                <button
                  class="btn-delete"
                  (click)="deleteProject(p)"
                >🗑</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <span>📁</span>
          <h3>No projects yet</h3>
          <p *ngIf="auth.getRole() === 'Admin'">Create your first project above.</p>
          <p *ngIf="auth.getRole() !== 'Admin'">No projects have been created yet.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; max-width: 1280px; margin: 0 auto; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.5rem; }
    h1 { font-size: 1.6rem; font-weight: 800; color: #0f172a; margin: 0 0 0.2rem; display: flex; align-items: center; gap: 0.6rem; }
    .count-badge { background: #3b82f6; color: white; border-radius: 20px; padding: 2px 10px; font-size: 0.95rem; font-weight: 700; }
    .subtitle { color: #64748b; font-size: 0.875rem; margin: 0; }
    .btn-primary { background: #3b82f6; color: white; padding: 0.6rem 1.25rem; border-radius: 9px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; font-family: inherit; white-space: nowrap; }
    .btn-primary:hover { background: #2563eb; }
    .create-form { background: white; border-radius: 14px; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid #e2e8f0; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .create-form h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 1.1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 2fr auto; gap: 0.875rem; align-items: end; }
    .form-group { display: flex; flex-direction: column; }
    .flex-2 { flex: 2; }
    label { font-size: 0.78rem; font-weight: 600; color: #64748b; margin-bottom: 0.35rem; }
    .input { padding: 0.65rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.875rem; font-family: inherit; outline: none; }
    .input:focus { border-color: #3b82f6; }
    .btn-create { padding: 0.65rem 1.25rem; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.875rem; font-family: inherit; white-space: nowrap; }
    .btn-create:hover:not(:disabled) { background: #059669; }
    .btn-create:disabled { opacity: 0.6; cursor: not-allowed; }
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .project-card { background: white; border-radius: 14px; overflow: hidden; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); transition: transform 0.15s, box-shadow 0.15s; }
    .project-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.09); }
    .project-card-top { padding: 1.5rem; display: flex; align-items: center; justify-content: center; }
    .project-emoji { font-size: 2.5rem; }
    .project-card-body { padding: 1.25rem; }
    .project-id { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; margin-bottom: 0.4rem; }
    h3 { font-size: 1.05rem; font-weight: 700; color: #0f172a; margin: 0 0 0.5rem; }
    p { color: #64748b; font-size: 0.85rem; line-height: 1.5; margin: 0 0 1rem; }
    .project-footer { display: flex; justify-content: space-between; align-items: center; }
    .created-date { color: #94a3b8; font-size: 0.78rem; }
    .action-btns { display: flex; gap: 0.35rem; }
    .btn-edit { background: none; border: 1px solid #e2e8f0; cursor: pointer; font-size: 0.75rem; padding: 0.25rem 0.5rem; border-radius: 5px; color: #64748b; font-family: inherit; }
    .btn-edit:hover { background: #fef3c7; border-color: #fbbf24; color: #d97706; }
    .btn-delete { background: none; border: none; cursor: pointer; font-size: 1rem; padding: 0.25rem; border-radius: 5px; color: #94a3b8; }
    .btn-delete:hover { background: #fee2e2; color: #dc2626; }
    .empty-state { text-align: center; padding: 5rem; color: #94a3b8; }
    .empty-state span { font-size: 4rem; display: block; margin-bottom: 1rem; }
    .empty-state h3 { font-size: 1.2rem; font-weight: 700; color: #374151; margin-bottom: 0.5rem; }
    @media (max-width: 768px) { .form-row { grid-template-columns: 1fr; } }
  `]
})
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  newProject = { projectName: '', description: '' };
  showForm = false;
  creating = false;

  editingProject: Project | null = null;
  editData = { projectName: '', description: '' };
  saving = false;

  colors = [
    'linear-gradient(135deg,#dbeafe,#bfdbfe)',
    'linear-gradient(135deg,#dcfce7,#bbf7d0)',
    'linear-gradient(135deg,#fef3c7,#fde68a)',
    'linear-gradient(135deg,#ede9fe,#ddd6fe)',
    'linear-gradient(135deg,#fce7f3,#fbcfe8)',
    'linear-gradient(135deg,#ccfbf1,#99f6e4)'
  ];

  constructor(public auth: AuthService, private projectService: ProjectService) {}

  ngOnInit() {
    this.projectService.getProjects().subscribe(p => this.projects = p);
  }

  create() {
    if (!this.newProject.projectName.trim()) return;
    this.creating = true;
    this.projectService.createProject(this.newProject).subscribe(p => {
      this.projects.unshift(p);
      this.newProject = { projectName: '', description: '' };
      this.showForm = false;
      this.creating = false;
    });
  }

  deleteProject(p: Project) {
    if (!confirm(`Delete project "${p.projectName}"?`)) return;
    this.projectService.deleteProject(p.projectId).subscribe(() => {
      this.projects = this.projects.filter(pr => pr.projectId !== p.projectId);
    });
  }

  startEdit(p: Project) {
    this.editingProject = p;
    this.editData = { projectName: p.projectName, description: p.description };
    this.showForm = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveEdit() {
    if (!this.editingProject || !this.editData.projectName.trim()) return;
    this.saving = true;
    this.projectService.updateProject(this.editingProject.projectId, this.editData).subscribe(updated => {
      const idx = this.projects.findIndex(p => p.projectId === updated.projectId);
      if (idx !== -1) this.projects[idx] = updated;
      this.editingProject = null;
      this.saving = false;
    });
  }

  cancelEdit() {
    this.editingProject = null;
    this.editData = { projectName: '', description: '' };
  }
}
