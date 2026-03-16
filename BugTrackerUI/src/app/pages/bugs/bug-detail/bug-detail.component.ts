import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BugService } from '../../../core/services/bug.service';
import { UserService } from '../../../core/services/user.service';
import { NavbarComponent } from '../../../shared/navbar/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { Bug, User } from '../../../models/models';

@Component({
  selector: 'app-bug-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, RouterLink],
  template: `
    <app-navbar></app-navbar>
    <div class="page" *ngIf="bug; else loadingTpl">

      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <a routerLink="/bugs">Bugs</a> <span>/</span> <span>#{{ bug.bugId }} {{ bug.title | slice:0:40 }}</span>
      </div>

      <!-- Bug Header -->
      <div class="bug-header">
        <div class="header-left">
          <div class="header-top">
            <span class="bug-id-tag">#{{ bug.bugId }}</span>
            <span class="badge" [class]="'priority-' + bug.priority.toLowerCase()">{{ bug.priority }}</span>
            <span class="badge" [class]="'status-' + bug.status.toLowerCase()">{{ bug.status }}</span>
          </div>
          <h1>{{ bug.title }}</h1>
          <div class="header-meta">
            <span>📁 {{ bug.projectName }}</span>
            <span>📅 {{ bug.createdDate | date:'MMMM d, y' }}</span>
            <span>👤 {{ bug.assignedToName || 'Unassigned' }}</span>
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <!-- Main Column -->
        <div class="main-col">

          <!-- Description -->
          <div class="section">
            <h3>📝 Description</h3>
            <div class="description-text">{{ bug.description }}</div>
          </div>

          <!-- Update Status -->
          <div class="section" *ngIf="canEdit">
            <h3>⚙️ Update Bug</h3>
            <div class="update-form">
              <div class="update-row">
                <div class="form-group">
                  <label>Status</label>
                  <select [(ngModel)]="newStatus" class="select">
                    <option *ngFor="let s of statusOptions" [value]="s">{{ s }}</option>
                  </select>
                </div>
                <div class="form-group" *ngIf="canAssign">
                  <label>Assign To</label>
                  <select [(ngModel)]="newAssignee" class="select">
                    <option [value]="null">Unassigned</option>
                    <option *ngFor="let u of developers" [value]="u.userId">{{ u.name }}</option>
                  </select>
                </div>
                <div class="form-group form-group-btn">
                  <label>&nbsp;</label>
                  <button class="btn-update" (click)="updateBug()">Update</button>
                </div>
              </div>
              <div class="update-success" *ngIf="updateSuccess">✅ Bug updated successfully!</div>
            </div>
          </div>

          <!-- Screenshot Upload -->
          <div class="section">
            <h3>🖼️ Screenshots & Attachments</h3>
            <div class="upload-area" (dragover)="$event.preventDefault()" (drop)="onDrop($event)">
              <input type="file" #fileInput (change)="onFileSelect($event)" accept="image/*,.pdf" style="display:none" />
              <div class="upload-placeholder" (click)="fileInput.click()">
                <span class="upload-icon">📎</span>
                <p>Click to upload or drag & drop</p>
                <small>PNG, JPG, PDF up to 10MB</small>
              </div>
            </div>
            <div class="selected-file" *ngIf="selectedFile">
              <span>📄 {{ selectedFile.name }}</span>
              <button class="btn-upload" (click)="uploadFile()" [disabled]="uploading">
                {{ uploading ? 'Uploading…' : 'Upload' }}
              </button>
            </div>
            <div class="attachments-list" *ngIf="bug.attachments?.length">
              <a
                *ngFor="let a of bug.attachments"
                [href]="'http://localhost:5000' + a.filePath"
                target="_blank"
                class="attachment-item"
              >
                <span>🖼️</span> {{ a.fileName }}
              </a>
            </div>
            <p class="no-attachments" *ngIf="!bug.attachments?.length && !selectedFile">No attachments yet.</p>
          </div>

          <!-- Comments -->
          <div class="section">
            <h3>💬 Comments <span class="comment-count-badge">{{ bug.comments?.length || 0 }}</span></h3>
            <div class="comments-list">
              <div class="comment" *ngFor="let c of bug.comments">
                <div class="comment-avatar">{{ c.userName.charAt(0) }}</div>
                <div class="comment-body">
                  <div class="comment-header">
                    <strong>{{ c.userName }}</strong>
                    <span class="comment-time">{{ c.createdDate | date:'MMM d, h:mm a' }}</span>
                  </div>
                  <p>{{ c.message }}</p>
                </div>
              </div>
              <div class="no-comments" *ngIf="!bug.comments?.length">
                No comments yet. Be the first to comment!
              </div>
            </div>
            <div class="add-comment">
              <div class="my-avatar">{{ auth.getUser()?.name?.charAt(0) }}</div>
              <div class="comment-input-wrap">
                <textarea
                  [(ngModel)]="newComment"
                  placeholder="Add a comment… (mention steps tried, findings, etc.)"
                  class="comment-textarea"
                  rows="3"
                ></textarea>
                <div class="comment-actions">
                  <button class="btn-comment" (click)="addComment()" [disabled]="!newComment.trim()">
                    Post Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="side-col">
          <div class="info-card">
            <h3>Bug Details</h3>
            <div class="info-row">
              <label>Status</label>
              <span class="badge" [class]="'status-' + bug.status.toLowerCase()">{{ bug.status }}</span>
            </div>
            <div class="info-row">
              <label>Priority</label>
              <span class="badge" [class]="'priority-' + bug.priority.toLowerCase()">{{ bug.priority }}</span>
            </div>
            <div class="info-row">
              <label>Project</label>
              <span class="project-tag">{{ bug.projectName }}</span>
            </div>
            <div class="info-row">
              <label>Assigned To</label>
              <span>{{ bug.assignedToName || '—' }}</span>
            </div>
            <div class="info-row">
              <label>Reported On</label>
              <span>{{ bug.createdDate | date:'MMM d, y' }}</span>
            </div>
            <div class="info-row">
              <label>Bug ID</label>
              <span class="mono">#{{ bug.bugId }}</span>
            </div>
          </div>

          <!-- Workflow Timeline -->
          <div class="info-card workflow-card">
            <h3>Bug Workflow</h3>
            <div class="workflow">
              <div class="workflow-step" [class.done]="isStatusPast('Open')" [class.current]="bug.status === 'Open'">
                <div class="step-dot"></div>
                <div class="step-info"><strong>Open</strong><small>Bug reported</small></div>
              </div>
              <div class="workflow-step" [class.done]="isStatusPast('InProgress')" [class.current]="bug.status === 'InProgress'">
                <div class="step-dot"></div>
                <div class="step-info"><strong>In Progress</strong><small>Developer working</small></div>
              </div>
              <div class="workflow-step" [class.done]="isStatusPast('Fixed')" [class.current]="bug.status === 'Fixed'">
                <div class="step-dot"></div>
                <div class="step-info"><strong>Fixed</strong><small>Fix applied</small></div>
              </div>
              <div class="workflow-step" [class.done]="bug.status === 'Closed'" [class.current]="bug.status === 'Closed'">
                <div class="step-dot"></div>
                <div class="step-info"><strong>Closed</strong><small>Verified & closed</small></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ng-template #loadingTpl>
      <div class="loading"><div class="spinner-ring"></div><p>Loading bug details…</p></div>
    </ng-template>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; max-width: 1200px; margin: 0 auto; }
    .breadcrumb { display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; color: #94a3b8; margin-bottom: 1.5rem; }
    .breadcrumb a { color: #3b82f6; text-decoration: none; font-weight: 600; }
    .bug-header { margin-bottom: 1.75rem; background: white; border-radius: 14px; padding: 1.5rem 2rem; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .header-top { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.75rem; }
    .bug-id-tag { background: #f1f5f9; color: #64748b; padding: 2px 8px; border-radius: 5px; font-size: 0.78rem; font-weight: 700; }
    h1 { font-size: 1.5rem; font-weight: 800; color: #0f172a; margin: 0 0 0.75rem; line-height: 1.3; }
    .header-meta { display: flex; gap: 1.5rem; color: #64748b; font-size: 0.85rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 280px; gap: 1.25rem; align-items: start; }
    .section { background: white; border-radius: 14px; padding: 1.5rem; margin-bottom: 1.25rem; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .section h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 1.1rem; display: flex; align-items: center; gap: 0.4rem; }
    .description-text { color: #374151; line-height: 1.7; font-size: 0.9rem; white-space: pre-wrap; }
    .update-row { display: grid; grid-template-columns: 1fr 1fr auto; gap: 0.75rem; align-items: end; }
    .form-group { display: flex; flex-direction: column; }
    label { font-size: 0.78rem; font-weight: 600; color: #64748b; margin-bottom: 0.35rem; }
    .select { padding: 0.6rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.875rem; font-family: inherit; outline: none; background: #fafafa; }
    .select:focus { border-color: #3b82f6; }
    .btn-update { padding: 0.6rem 1.25rem; background: #3b82f6; color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 0.875rem; font-family: inherit; white-space: nowrap; }
    .btn-update:hover { background: #2563eb; }
    .update-success { color: #16a34a; font-size: 0.85rem; margin-top: 0.75rem; }
    /* Upload */
    .upload-area { border: 2px dashed #e2e8f0; border-radius: 10px; padding: 1.5rem; cursor: pointer; transition: border-color 0.15s; }
    .upload-area:hover { border-color: #3b82f6; }
    .upload-placeholder { text-align: center; }
    .upload-icon { font-size: 2rem; display: block; margin-bottom: 0.5rem; }
    .upload-placeholder p { color: #374151; font-size: 0.875rem; font-weight: 500; margin: 0 0 0.25rem; }
    .upload-placeholder small { color: #94a3b8; font-size: 0.78rem; }
    .selected-file { display: flex; align-items: center; justify-content: space-between; margin-top: 0.75rem; padding: 0.65rem 1rem; background: #f8fafc; border-radius: 8px; font-size: 0.875rem; color: #374151; }
    .btn-upload { background: #8b5cf6; color: white; border: none; padding: 0.4rem 0.875rem; border-radius: 7px; cursor: pointer; font-weight: 600; font-size: 0.82rem; font-family: inherit; }
    .btn-upload:disabled { opacity: 0.6; }
    .attachments-list { margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .attachment-item { display: flex; align-items: center; gap: 0.5rem; color: #3b82f6; text-decoration: none; font-size: 0.875rem; padding: 0.5rem 0.75rem; background: #eff6ff; border-radius: 7px; }
    .attachment-item:hover { background: #dbeafe; }
    .no-attachments { color: #94a3b8; font-size: 0.85rem; margin-top: 0.5rem; }
    /* Comments */
    .comment-count-badge { background: #f1f5f9; color: #64748b; border-radius: 20px; padding: 1px 8px; font-size: 0.78rem; font-weight: 700; }
    .comments-list { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.25rem; }
    .comment { display: flex; gap: 0.75rem; }
    .comment-avatar {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.875rem; flex-shrink: 0;
    }
    .comment-body { flex: 1; }
    .comment-header { display: flex; justify-content: space-between; margin-bottom: 0.3rem; }
    .comment-header strong { font-size: 0.875rem; color: #0f172a; }
    .comment-time { font-size: 0.78rem; color: #94a3b8; }
    .comment-body p { margin: 0; color: #374151; font-size: 0.875rem; line-height: 1.5; background: #f8fafc; padding: 0.625rem 0.875rem; border-radius: 8px; }
    .no-comments { color: #94a3b8; font-size: 0.875rem; text-align: center; padding: 1.5rem; }
    .add-comment { display: flex; gap: 0.75rem; }
    .my-avatar {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, #0f172a, #1e293b);
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.875rem; flex-shrink: 0;
    }
    .comment-input-wrap { flex: 1; }
    .comment-textarea { width: 100%; padding: 0.7rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 9px; font-size: 0.875rem; font-family: inherit; outline: none; resize: vertical; }
    .comment-textarea:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
    .comment-actions { display: flex; justify-content: flex-end; margin-top: 0.5rem; }
    .btn-comment { background: #1e293b; color: white; border: none; padding: 0.5rem 1.25rem; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.85rem; font-family: inherit; }
    .btn-comment:hover:not(:disabled) { background: #0f172a; }
    .btn-comment:disabled { opacity: 0.4; cursor: not-allowed; }
    /* Sidebar */
    .info-card { background: white; border-radius: 14px; padding: 1.5rem; margin-bottom: 1rem; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .info-card h3 { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0 0 1rem; }
    .info-row { display: flex; flex-direction: column; gap: 0.2rem; padding: 0.625rem 0; border-bottom: 1px solid #f8fafc; }
    .info-row:last-child { border-bottom: none; }
    .info-row label { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: #94a3b8; }
    .info-row span { font-size: 0.875rem; color: #374151; font-weight: 500; }
    .mono { font-family: monospace; }
    .project-tag { background: #ede9fe; color: #7c3aed; padding: 2px 8px; border-radius: 5px; font-size: 0.78rem; font-weight: 600; display: inline-block; }
    /* Workflow */
    .workflow { display: flex; flex-direction: column; gap: 0; }
    .workflow-step { display: flex; align-items: flex-start; gap: 0.75rem; padding-bottom: 1rem; position: relative; }
    .workflow-step:not(:last-child)::after { content: ''; position: absolute; left: 7px; top: 18px; bottom: 0; width: 2px; background: #f1f5f9; }
    .step-dot { width: 16px; height: 16px; border-radius: 50%; background: #e2e8f0; border: 2px solid #e2e8f0; flex-shrink: 0; margin-top: 2px; transition: all 0.2s; position: relative; z-index: 1; }
    .workflow-step.done .step-dot { background: #10b981; border-color: #10b981; }
    .workflow-step.current .step-dot { background: #3b82f6; border-color: #3b82f6; box-shadow: 0 0 0 4px rgba(59,130,246,0.2); }
    .workflow-step.done::after { background: #10b981 !important; }
    .step-info strong { display: block; font-size: 0.82rem; color: #0f172a; }
    .workflow-step:not(.done):not(.current) .step-info strong { color: #94a3b8; }
    .step-info small { color: #94a3b8; font-size: 0.75rem; }
    .loading { display: flex; flex-direction: column; align-items: center; padding: 5rem; gap: 1rem; color: #94a3b8; }
    .spinner-ring { width: 36px; height: 36px; border: 3px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }
  `]
})
export class BugDetailComponent implements OnInit {
  bug: Bug | null = null;
  developers: User[] = [];
  newComment = '';
  newStatus = '';
  newAssignee: number | null = null;
  selectedFile: File | null = null;
  uploading = false;
  updateSuccess = false;

  private statusOrder = ['Open', 'InProgress', 'Fixed', 'Closed'];

  constructor(
    private route: ActivatedRoute,
    private bugService: BugService,
    private userService: UserService,
    public auth: AuthService
  ) {}

  get canEdit(): boolean {
    if (!this.bug) return false;
    const role = this.auth.getRole();
    if (role === 'Admin') return true;
    if (role === 'Tester') return true;
    // Developer: only if assigned to this bug
    if (role === 'Developer') return this.bug.assignedTo === this.auth.getUser()?.userId;
    return false;
  }

  get statusOptions(): string[] {
    const role = this.auth.getRole();
    if (role === 'Admin') return ['Open', 'InProgress', 'Fixed', 'Closed', 'Testing', 'Reopened'];
    if (role === 'Developer') return ['InProgress', 'Fixed'];
    if (role === 'Tester') return ['Open', 'Testing', 'Closed', 'Reopened'];
    return [];
  }

  get canAssign(): boolean {
    return this.auth.getRole() === 'Admin';
  }

  ngOnInit() {
    const id = +this.route.snapshot.params['id'];
    this.bugService.getBug(id).subscribe(b => {
      this.bug = b;
      this.newStatus = b.status;
      this.newAssignee = b.assignedTo ?? null;
    });
    this.userService.getDevelopers().subscribe(u => this.developers = u);
  }

  isStatusPast(status: string): boolean {
    if (!this.bug) return false;
    return this.statusOrder.indexOf(this.bug.status) > this.statusOrder.indexOf(status);
  }

  updateBug() {
    if (!this.bug) return;
    this.bugService.updateStatus(this.bug.bugId, {
      status: this.newStatus,
      assignedTo: this.newAssignee ?? undefined
    }).subscribe(() => {
      this.bug!.status = this.newStatus;
      if (this.newAssignee) {
        const dev = this.developers.find(d => d.userId === +this.newAssignee!);
        this.bug!.assignedToName = dev?.name;
      }
      this.updateSuccess = true;
      setTimeout(() => this.updateSuccess = false, 3000);
    });
  }

  addComment() {
    if (!this.newComment.trim() || !this.bug) return;
    this.bugService.addComment(this.bug.bugId, this.newComment).subscribe((c: any) => {
      this.bug!.comments.push({
        commentId: c.commentId,
        message: c.message,
        userName: this.auth.getUser()?.name ?? 'You',
        createdDate: new Date().toISOString()
      });
      this.newComment = '';
    });
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) this.selectedFile = input.files[0];
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files.length) this.selectedFile = event.dataTransfer.files[0];
  }

  uploadFile() {
    if (!this.selectedFile || !this.bug) return;
    this.uploading = true;
    this.bugService.uploadFile(this.bug.bugId, this.selectedFile).subscribe({
      next: (a: any) => {
        this.bug!.attachments.push({ attachmentId: a.attachmentId, filePath: a.filePath, fileName: a.fileName });
        this.selectedFile = null;
        this.uploading = false;
      },
      error: () => this.uploading = false
    });
  }
}
