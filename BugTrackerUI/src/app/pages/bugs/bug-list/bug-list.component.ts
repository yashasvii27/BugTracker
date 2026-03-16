import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BugService } from '../../../core/services/bug.service';
import { NavbarComponent } from '../../../shared/navbar/navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { Bug } from '../../../models/models';

@Component({
  selector: 'app-bug-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>Bug Tracker <span class="count-badge">{{ filtered.length }}</span></h1>
          <p class="subtitle">All reported bugs across your projects</p>
        </div>
        <a routerLink="/bugs/create" class="btn-primary">＋ Report Bug</a>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="search-wrap">
          <span class="search-icon">🔍</span>
          <input
            [(ngModel)]="search"
            placeholder="Search by title or description…"
            class="search-input"
            (input)="applyFilters()"
          />
        </div>
        <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Status</option>
          <option>Open</option><option>InProgress</option>
          <option>Fixed</option><option>Closed</option>
        </select>
        <select [(ngModel)]="priorityFilter" (change)="applyFilters()" class="filter-select">
          <option value="">All Priority</option>
          <option>Critical</option><option>High</option>
          <option>Medium</option><option>Low</option>
        </select>
        <button *ngIf="search || statusFilter || priorityFilter" class="btn-clear" (click)="clearFilters()">
          ✕ Clear
        </button>
      </div>

      <!-- Bug Cards Grid -->
      <div class="bugs-grid" *ngIf="filtered.length; else emptyState">
        <div class="bug-card" *ngFor="let bug of filtered">
          <div class="card-top">
            <span class="bug-id">#{{ bug.bugId }}</span>
            <div class="card-badges">
              <span class="badge" [class]="'priority-' + bug.priority.toLowerCase()">{{ bug.priority }}</span>
              <span class="badge" [class]="'status-' + bug.status.toLowerCase()">{{ bug.status }}</span>
            </div>
          </div>
          <h3 class="card-title">{{ bug.title }}</h3>
          <p class="card-desc">{{ bug.description | slice:0:100 }}{{ bug.description.length > 100 ? '…' : '' }}</p>
          <div class="card-meta">
            <span class="project-tag">📁 {{ bug.projectName }}</span>
            <span class="meta-date">{{ bug.createdDate | date:'MMM d' }}</span>
          </div>
          <div class="card-footer">
            <span class="assigned-to">
              <span class="avatar-sm">{{ bug.assignedToName ? bug.assignedToName.charAt(0) : '?' }}</span>
              {{ bug.assignedToName || 'Unassigned' }}
            </span>
            <div class="card-actions">
              <span class="comment-count" *ngIf="bug.comments?.length">
                💬 {{ bug.comments.length }}
              </span>
              <a [routerLink]="['/bugs', bug.bugId]" class="btn-view">View →</a>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <span class="empty-icon">🔍</span>
          <h3>No bugs found</h3>
          <p *ngIf="search || statusFilter || priorityFilter">Try adjusting your filters</p>
          <p *ngIf="!search && !statusFilter && !priorityFilter">
            No bugs reported yet. <a routerLink="/bugs/create">Be the first!</a>
          </p>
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
    .btn-primary { background: #3b82f6; color: white; padding: 0.6rem 1.25rem; border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 0.875rem; white-space: nowrap; }
    .btn-primary:hover { background: #2563eb; }

    .filters-bar { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; align-items: center; flex-wrap: wrap; }
    .search-wrap { flex: 1; min-width: 220px; position: relative; }
    .search-icon { position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); font-size: 0.9rem; }
    .search-input {
      width: 100%; padding: 0.65rem 1rem 0.65rem 2.4rem; border: 1.5px solid #e2e8f0;
      border-radius: 9px; font-size: 0.875rem; outline: none; font-family: inherit; background: white;
    }
    .search-input:focus { border-color: #3b82f6; }
    .filter-select {
      padding: 0.65rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 9px;
      font-size: 0.875rem; background: white; cursor: pointer; font-family: inherit; outline: none;
    }
    .filter-select:focus { border-color: #3b82f6; }
    .btn-clear { padding: 0.6rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 9px; background: white; cursor: pointer; font-size: 0.82rem; color: #64748b; font-family: inherit; }
    .btn-clear:hover { border-color: #94a3b8; color: #374151; }

    .bugs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 1rem; }
    .bug-card {
      background: white; border-radius: 12px; padding: 1.25rem;
      border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      display: flex; flex-direction: column; gap: 0.6rem;
      transition: transform 0.15s, box-shadow 0.15s;
    }
    .bug-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.09); }
    .card-top { display: flex; justify-content: space-between; align-items: center; }
    .bug-id { color: #94a3b8; font-size: 0.78rem; font-weight: 700; }
    .card-badges { display: flex; gap: 0.4rem; }
    .card-title { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0; line-height: 1.4; }
    .card-desc { color: #64748b; font-size: 0.83rem; line-height: 1.5; margin: 0; flex: 1; }
    .card-meta { display: flex; justify-content: space-between; align-items: center; }
    .project-tag { background: #ede9fe; color: #7c3aed; padding: 2px 8px; border-radius: 5px; font-size: 0.75rem; font-weight: 600; }
    .meta-date { color: #94a3b8; font-size: 0.78rem; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.6rem; border-top: 1px solid #f8fafc; }
    .assigned-to { display: flex; align-items: center; gap: 0.4rem; color: #64748b; font-size: 0.82rem; }
    .avatar-sm {
      width: 20px; height: 20px; border-radius: 5px; background: #e2e8f0;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.7rem; font-weight: 700; color: #475569;
    }
    .card-actions { display: flex; align-items: center; gap: 0.6rem; }
    .comment-count { color: #94a3b8; font-size: 0.78rem; }
    .btn-view { color: #3b82f6; text-decoration: none; font-weight: 700; font-size: 0.82rem; }
    .btn-view:hover { color: #1d4ed8; }

    .empty-state { text-align: center; padding: 5rem 2rem; }
    .empty-icon { font-size: 4rem; display: block; margin-bottom: 1rem; }
    .empty-state h3 { font-size: 1.2rem; font-weight: 700; color: #0f172a; margin: 0 0 0.5rem; }
    .empty-state p { color: #64748b; margin: 0; }
    .empty-state a { color: #3b82f6; text-decoration: none; font-weight: 600; }

    @media (max-width: 768px) { .bugs-grid { grid-template-columns: 1fr; } }
  `]
})
export class BugListComponent implements OnInit {
  bugs: Bug[] = [];
  filtered: Bug[] = [];
  search = '';
  statusFilter = '';
  priorityFilter = '';

  constructor(private bugService: BugService, public auth: AuthService) {}

  ngOnInit() {
    this.bugService.getBugs().subscribe(b => {
      this.bugs = b;
      this.filtered = b;
    });
  }

  applyFilters() {
    const s = this.search.toLowerCase();
    this.filtered = this.bugs.filter(b =>
      (!s || b.title.toLowerCase().includes(s) || b.description.toLowerCase().includes(s)) &&
      (!this.statusFilter || b.status === this.statusFilter) &&
      (!this.priorityFilter || b.priority === this.priorityFilter)
    );
  }

  clearFilters() {
    this.search = ''; this.statusFilter = ''; this.priorityFilter = '';
    this.filtered = this.bugs;
  }
}
