import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../models/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <div class="page-header">
        <div>
          <h1>User Management <span class="count-badge">{{ users.length }}</span></h1>
          <p class="subtitle">Manage team members and their roles</p>
        </div>
        <button class="btn-primary" (click)="showForm = !showForm; cancelEdit()">
          {{ showForm ? '✕ Cancel' : '＋ Add User' }}
        </button>
      </div>

      <!-- Add User Form -->
      <div class="create-form" *ngIf="showForm">
        <h3>Add New User</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>Full Name *</label>
            <input [(ngModel)]="newUser.name" placeholder="John Doe" class="input" />
          </div>
          <div class="form-group">
            <label>Email *</label>
            <input type="email" [(ngModel)]="newUser.email" placeholder="john@company.com" class="input" />
          </div>
          <div class="form-group">
            <label>Password *</label>
            <input type="password" [(ngModel)]="newUser.password" placeholder="Min. 6 characters" class="input" />
          </div>
          <div class="form-group">
            <label>Role</label>
            <select [(ngModel)]="newUser.role" class="select">
              <option value="Developer">Developer</option>
              <option value="Tester">Tester</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="alert-error" *ngIf="createError">⚠ {{ createError }}</div>
        <div class="alert-success" *ngIf="createSuccess">✅ User added successfully!</div>
        <button class="btn-create" (click)="addUser()" [disabled]="creating">
          {{ creating ? 'Adding…' : 'Add User' }}
        </button>
      </div>

      <!-- Edit User Form -->
      <div class="create-form" style="border-color:#fbbf24;background:#fffbeb" *ngIf="editingUser">
        <h3>✏️ Edit User — {{ editingUser.name }}</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>Full Name</label>
            <input [(ngModel)]="editData.name" placeholder="Full name" class="input" />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="editData.email" placeholder="Email" class="input" />
          </div>
          <div class="form-group">
            <label>New Password <small style="color:#94a3b8">(leave blank to keep)</small></label>
            <input type="password" [(ngModel)]="editData.password" placeholder="Optional" class="input" />
          </div>
          <div class="form-group">
            <label>Role</label>
            <select [(ngModel)]="editData.role" class="select">
              <option value="Developer">Developer</option>
              <option value="Tester">Tester</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="alert-error" *ngIf="editError">⚠ {{ editError }}</div>
        <div style="display:flex;gap:0.6rem">
          <button class="btn-create" style="background:#f59e0b" (click)="saveEdit()" [disabled]="saving">
            {{ saving ? 'Saving…' : '✅ Save Changes' }}
          </button>
          <button class="btn-cancel" (click)="cancelEdit()">✕ Cancel</button>
        </div>
      </div>

      <!-- Users Table -->
      <div class="table-card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let u of users">
                <td>
                  <div class="user-cell">
                    <div class="avatar" [class]="'avatar-' + u.role.toLowerCase()">
                      {{ u.name.charAt(0).toUpperCase() }}
                    </div>
                    <div>
                      <div class="user-name">{{ u.name }}</div>
                      <div class="user-id">ID: {{ u.userId }}</div>
                    </div>
                  </div>
                </td>
                <td class="email-cell">{{ u.email }}</td>
                <td>
                  <span class="role-badge" [class]="'role-' + u.role.toLowerCase()">
                    {{ getRoleIcon(u.role) }} {{ u.role }}
                  </span>
                </td>
                <td>
                  <div style="display:flex;gap:0.4rem">
                    <button class="btn-edit-row" (click)="startEdit(u)">✏️ Edit</button>
                    <button
                      class="btn-delete"
                      (click)="deleteUser(u)"
                      [disabled]="u.userId === auth.getUser()?.userId"
                      title="Delete user"
                    >🗑 Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="empty-state" *ngIf="!users.length">
          <span>👥</span><p>No users found.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; max-width: 1100px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    h1 { font-size: 1.6rem; font-weight: 800; color: #0f172a; margin: 0 0 0.2rem; display: flex; align-items: center; gap: 0.6rem; }
    .count-badge { background: #3b82f6; color: white; border-radius: 20px; padding: 2px 10px; font-size: 0.95rem; font-weight: 700; }
    .subtitle { color: #64748b; font-size: 0.875rem; margin: 0; }
    .btn-primary { background: #3b82f6; color: white; padding: 0.6rem 1.25rem; border-radius: 9px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; font-family: inherit; }
    .btn-primary:hover { background: #2563eb; }
    .create-form { background: white; border-radius: 14px; padding: 1.75rem; margin-bottom: 1.5rem; border: 1px solid #e2e8f0; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .create-form h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 1.1rem; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 0.875rem; margin-bottom: 1rem; }
    .form-group { display: flex; flex-direction: column; }
    label { font-size: 0.78rem; font-weight: 600; color: #64748b; margin-bottom: 0.35rem; }
    .input, .select { padding: 0.65rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.875rem; font-family: inherit; outline: none; background: white; }
    .input:focus, .select:focus { border-color: #3b82f6; }
    .alert-error { background: #fef2f2; color: #dc2626; padding: 0.6rem 1rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 0.75rem; }
    .alert-success { background: #f0fdf4; color: #16a34a; padding: 0.6rem 1rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 0.75rem; }
    .btn-create { background: #10b981; color: white; border: none; padding: 0.65rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.875rem; font-family: inherit; }
    .btn-create:hover:not(:disabled) { background: #059669; }
    .btn-create:disabled { opacity: 0.6; }
    .btn-cancel { background: white; color: #64748b; border: 1.5px solid #e2e8f0; padding: 0.65rem 1.25rem; border-radius: 8px; cursor: pointer; font-size: 0.875rem; font-family: inherit; }
    .btn-cancel:hover { background: #f1f5f9; }
    .table-card { background: white; border-radius: 14px; overflow: hidden; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f8fafc; padding: 0.75rem 1.25rem; text-align: left; font-size: 0.75rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; }
    td { padding: 0.875rem 1.25rem; border-top: 1px solid #f8fafc; }
    tr:hover td { background: #f8fafc; }
    .user-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar { width: 36px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; color: white; }
    .avatar-admin { background: linear-gradient(135deg,#f59e0b,#d97706); }
    .avatar-developer { background: linear-gradient(135deg,#3b82f6,#2563eb); }
    .avatar-tester { background: linear-gradient(135deg,#10b981,#059669); }
    .user-name { font-size: 0.875rem; font-weight: 600; color: #0f172a; }
    .user-id { font-size: 0.72rem; color: #94a3b8; }
    .email-cell { font-size: 0.875rem; color: #64748b; }
    .role-badge { padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
    .role-admin { background: #fef3c7; color: #d97706; }
    .role-developer { background: #dbeafe; color: #2563eb; }
    .role-tester { background: #dcfce7; color: #16a34a; }
    .btn-delete { background: none; border: 1px solid #e2e8f0; padding: 0.35rem 0.75rem; border-radius: 7px; cursor: pointer; font-size: 0.78rem; color: #64748b; font-family: inherit; }
    .btn-delete:hover:not(:disabled) { border-color: #fca5a5; background: #fef2f2; color: #dc2626; }
    .btn-delete:disabled { opacity: 0.35; cursor: not-allowed; }
    .btn-edit-row { background: none; border: 1px solid #e2e8f0; padding: 0.35rem 0.65rem; border-radius: 7px; cursor: pointer; font-size: 0.78rem; color: #64748b; font-family: inherit; }
    .btn-edit-row:hover { background: #fef3c7; border-color: #fbbf24; color: #d97706; }
    .empty-state { padding: 3rem; text-align: center; color: #94a3b8; }
    .empty-state span { font-size: 3rem; display: block; margin-bottom: 0.5rem; }
    @media (max-width: 900px) { .form-grid { grid-template-columns: 1fr 1fr; } }
  `]
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  newUser = { name: '', email: '', password: '', role: 'Developer' };
  showForm = false;
  creating = false;
  createError = '';
  createSuccess = false;

  editingUser: User | null = null;
  editData = { name: '', email: '', role: 'Developer', password: '' };
  editError = '';
  saving = false;

  constructor(public auth: AuthService, private userService: UserService) {}

  ngOnInit() {
    this.userService.getUsers().subscribe(u => this.users = u);
  }

  getRoleIcon(role: string) {
    return { Admin: '👑', Developer: '👨‍💻', Tester: '🧪' }[role] ?? '👤';
  }

  addUser() {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.password) {
      this.createError = 'All fields are required'; return;
    }
    this.creating = true; this.createError = '';
    this.userService.createUser(this.newUser).subscribe({
      next: (u) => {
        this.users.push(u);
        this.newUser = { name: '', email: '', password: '', role: 'Developer' };
        this.createSuccess = true;
        this.creating = false;
        this.showForm = false;
        setTimeout(() => this.createSuccess = false, 3000);
      },
      error: (e) => {
        this.createError = e.error?.message || 'Failed to create user';
        this.creating = false;
      }
    });
  }

  startEdit(u: User) {
    this.editingUser = u;
    this.editData = { name: u.name, email: u.email, role: u.role, password: '' };
    this.editError = '';
    this.showForm = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveEdit() {
    if (!this.editingUser) return;
    this.saving = true; this.editError = '';
    const payload: any = { name: this.editData.name, email: this.editData.email, role: this.editData.role };
    if (this.editData.password) payload.password = this.editData.password;
    this.userService.updateUser(this.editingUser.userId, payload).subscribe({
      next: (updated: any) => {
        const idx = this.users.findIndex(u => u.userId === updated.userId);
        if (idx !== -1) this.users[idx] = { ...this.users[idx], ...updated };
        this.editingUser = null;
        this.saving = false;
      },
      error: (e: any) => {
        this.editError = e.error?.message || 'Failed to update user';
        this.saving = false;
      }
    });
  }

  cancelEdit() {
    this.editingUser = null;
    this.editData = { name: '', email: '', role: 'Developer', password: '' };
    this.editError = '';
  }

  deleteUser(u: User) {
    if (!confirm(`Delete user "${u.name}"? This cannot be undone.`)) return;
    this.userService.deleteUser(u.userId).subscribe(() => {
      this.users = this.users.filter(usr => usr.userId !== u.userId);
    });
  }
}
