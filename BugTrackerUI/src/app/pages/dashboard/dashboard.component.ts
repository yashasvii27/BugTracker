import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BugService } from '../../core/services/bug.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { Dashboard, BugsByTester, TesterActivity } from '../../models/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p class="subtitle">Welcome back, <strong>{{ auth.getUser()?.name }}</strong> 👋</p>
        </div>
        <a routerLink="/bugs/create" class="btn-primary">＋ Report Bug</a>
      </div>

      <div *ngIf="data; else loading">
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card" style="--accent:#3b82f6">
            <div class="stat-top">
              <span class="stat-label">Total Bugs</span>
              <span class="stat-icon">🐛</span>
            </div>
            <div class="stat-number">{{ data.total }}</div>
            <div class="stat-bar"><div class="stat-fill" style="width:100%;background:#3b82f6"></div></div>
          </div>
          <div class="stat-card" style="--accent:#ef4444">
            <div class="stat-top">
              <span class="stat-label">Open</span>
              <span class="stat-icon">🔴</span>
            </div>
            <div class="stat-number">{{ data.open }}</div>
            <div class="stat-bar"><div class="stat-fill" [style.width]="pct(data.open)" style="background:#ef4444"></div></div>
          </div>
          <div class="stat-card" style="--accent:#f59e0b">
            <div class="stat-top">
              <span class="stat-label">In Progress</span>
              <span class="stat-icon">🔧</span>
            </div>
            <div class="stat-number">{{ data.inProgress }}</div>
            <div class="stat-bar"><div class="stat-fill" [style.width]="pct(data.inProgress)" style="background:#f59e0b"></div></div>
          </div>
          <div class="stat-card" style="--accent:#10b981">
            <div class="stat-top">
              <span class="stat-label">Fixed</span>
              <span class="stat-icon">✅</span>
            </div>
            <div class="stat-number">{{ data.fixed }}</div>
            <div class="stat-bar"><div class="stat-fill" [style.width]="pct(data.fixed)" style="background:#10b981"></div></div>
          </div>
          <div class="stat-card" style="--accent:#64748b">
            <div class="stat-top">
              <span class="stat-label">Closed</span>
              <span class="stat-icon">🔒</span>
            </div>
            <div class="stat-number">{{ data.closed }}</div>
            <div class="stat-bar"><div class="stat-fill" [style.width]="pct(data.closed)" style="background:#64748b"></div></div>
          </div>
          <div class="stat-card" style="--accent:#dc2626">
            <div class="stat-top">
              <span class="stat-label">Critical Priority</span>
              <span class="stat-icon">🚨</span>
            </div>
            <div class="stat-number">{{ data.critical }}</div>
            <div class="stat-bar"><div class="stat-fill" [style.width]="pct(data.critical)" style="background:#dc2626"></div></div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="charts-row">
          <div class="chart-card">
            <h3>Bug Status Overview</h3>
            <div class="chart-wrap">
              <canvas #statusChart></canvas>
            </div>
          </div>
          <div class="chart-card">
            <h3>Priority Distribution</h3>
            <div class="chart-wrap">
              <canvas #priorityChart></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Bugs Table -->
        <div class="table-card">
          <div class="table-header">
            <h3>Recent Bugs</h3>
            <a routerLink="/bugs" class="view-all">View all →</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Title</th><th>Project</th>
                  <th>Priority</th><th>Status</th><th>Date</th><th></th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let bug of data.recentBugs">
                  <td class="bug-id">#{{ bug.bugId }}</td>
                  <td class="bug-title">{{ bug.title }}</td>
                  <td><span class="project-tag">{{ bug.projectName }}</span></td>
                  <td><span class="badge" [class]="'priority-' + bug.priority.toLowerCase()">{{ bug.priority }}</span></td>
                  <td><span class="badge" [class]="'status-' + bug.status.toLowerCase()">{{ bug.status }}</span></td>
                  <td class="date-cell">{{ bug.createdDate | date:'MMM d, y' }}</td>
                  <td><a [routerLink]="['/bugs', bug.bugId]" class="link-btn">View →</a></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div *ngIf="!data.recentBugs?.length" class="empty">
            <span>🎉</span><p>No bugs yet! <a routerLink="/bugs/create">Report the first one</a></p>
          </div>
        </div>

        <!-- ═══════ ADMIN ONLY: Tester Analytics ═══════ -->
        <ng-container *ngIf="auth.getRole() === 'Admin'">

          <!-- Tester Summary Cards -->
          <div class="section-header">
            <h2>🧪 Tester Analytics</h2>
            <p>Bugs raised by each tester and their current status</p>
          </div>

          <div class="tester-cards" *ngIf="data.bugsByTester?.length; else noTesters">
            <div class="tester-card" *ngFor="let t of data.bugsByTester">
              <div class="tester-card-top">
                <div class="tester-avatar">{{ t.testerName.charAt(0).toUpperCase() }}</div>
                <div>
                  <div class="tester-name">{{ t.testerName }}</div>
                  <div class="tester-sub">{{ t.bugCount }} bug{{ t.bugCount !== 1 ? 's' : '' }} reported</div>
                </div>
                <div class="tester-total">{{ t.bugCount }}</div>
              </div>
              <div class="tester-stats">
                <div class="tstat"><span class="tstat-dot" style="background:#ef4444"></span> Open <strong>{{ t.open }}</strong></div>
                <div class="tstat"><span class="tstat-dot" style="background:#10b981"></span> Fixed <strong>{{ t.fixed }}</strong></div>
                <div class="tstat"><span class="tstat-dot" style="background:#64748b"></span> Closed <strong>{{ t.closed }}</strong></div>
              </div>
              <div class="tester-bar">
                <div class="tbar-fill" style="background:#ef4444" [style.width]="tPct(t.open, t.bugCount)"></div>
                <div class="tbar-fill" style="background:#10b981" [style.width]="tPct(t.fixed, t.bugCount)"></div>
                <div class="tbar-fill" style="background:#64748b" [style.width]="tPct(t.closed, t.bugCount)"></div>
              </div>
            </div>
          </div>
          <ng-template #noTesters>
            <div class="empty-testers">No tester activity yet.</div>
          </ng-template>

          <!-- Tester Bug Chart -->
          <div class="chart-card" style="margin-bottom:1.5rem" *ngIf="data.bugsByTester?.length">
            <h3>Bugs Reported per Tester</h3>
            <div class="chart-wrap" style="height:220px">
              <canvas #testerChart></canvas>
            </div>
          </div>

          <!-- Full Tester Activity Table -->
          <div class="table-card">
            <div class="table-header">
              <h3>🧪 Tester Bug Activity Log</h3>
              <span class="count-pill">{{ data.testerActivity?.length || 0 }} entries</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tester</th>
                    <th>Bug Title</th>
                    <th>Project</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Reported On</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let a of data.testerActivity">
                    <td class="bug-id">#{{ a.bugId }}</td>
                    <td>
                      <div class="reporter-cell">
                        <div class="reporter-avatar">{{ a.testerName.charAt(0).toUpperCase() }}</div>
                        <div>
                          <div class="reporter-name">{{ a.testerName }}</div>
                          <div class="reporter-email">{{ a.testerEmail }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="bug-title">{{ a.title }}</td>
                    <td><span class="project-tag">{{ a.projectName }}</span></td>
                    <td><span class="badge" [class]="'priority-' + a.priority.toLowerCase()">{{ a.priority }}</span></td>
                    <td><span class="badge" [class]="'status-' + a.status.toLowerCase()">{{ a.status }}</span></td>
                    <td class="date-cell">{{ a.createdDate | date:'MMM d, y, h:mm a' }}</td>
                    <td><a [routerLink]="['/bugs', a.bugId]" class="link-btn">View →</a></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div *ngIf="!data.testerActivity?.length" class="empty">
              <span>🧪</span><p>No bugs reported by testers yet.</p>
            </div>
          </div>

        </ng-container>
        <!-- ═══════ END ADMIN SECTION ═══════ -->
      </div>

      <ng-template #loading>
        <div class="loading-state">
          <div class="spinner-ring"></div>
          <p>Loading dashboard…</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; max-width: 1280px; margin: 0 auto; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.75rem; }
    h1 { font-size: 1.6rem; font-weight: 800; color: #0f172a; margin: 0 0 0.2rem; }
    .subtitle { color: #64748b; margin: 0; font-size: 0.9rem; }
    .subtitle strong { color: #0f172a; }
    .btn-primary {
      background: #3b82f6; color: white; padding: 0.6rem 1.25rem;
      border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 0.875rem;
      white-space: nowrap;
    }
    .btn-primary:hover { background: #2563eb; }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .stat-card {
      background: white; border-radius: 12px; padding: 1.1rem 1.25rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05); border: 1px solid #f1f5f9;
    }
    .stat-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; }
    .stat-label { font-size: 0.75rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px; }
    .stat-icon { font-size: 1.1rem; }
    .stat-number { font-size: 2rem; font-weight: 800; color: #0f172a; line-height: 1; margin-bottom: 0.75rem; }
    .stat-bar { height: 4px; background: #f1f5f9; border-radius: 2px; overflow: hidden; }
    .stat-fill { height: 100%; border-radius: 2px; transition: width 0.8s ease; }

    /* Charts */
    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; }
    .chart-card {
      background: white; border-radius: 12px; padding: 1.5rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05); border: 1px solid #f1f5f9;
    }
    .chart-card h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 1.25rem; }
    .chart-wrap { height: 200px; display: flex; align-items: center; justify-content: center; }

    /* Table */
    .table-card {
      background: white; border-radius: 12px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden;
    }
    .table-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid #f1f5f9; }
    .table-header h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0; }
    .view-all { color: #3b82f6; text-decoration: none; font-size: 0.85rem; font-weight: 600; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f8fafc; padding: 0.65rem 1.25rem; text-align: left; font-size: 0.75rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; }
    td { padding: 0.85rem 1.25rem; border-top: 1px solid #f8fafc; font-size: 0.875rem; color: #374151; }
    tr:hover td { background: #f8fafc; }
    .bug-id { color: #94a3b8; font-weight: 600; font-size: 0.8rem; }
    .bug-title { font-weight: 500; color: #0f172a; max-width: 260px; }
    .date-cell { color: #94a3b8; white-space: nowrap; }
    .project-tag { background: #ede9fe; color: #7c3aed; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
    .link-btn { color: #3b82f6; text-decoration: none; font-weight: 600; font-size: 0.82rem; white-space: nowrap; }

    .empty { padding: 2.5rem; text-align: center; color: #94a3b8; }
    .empty span { font-size: 2.5rem; display: block; margin-bottom: 0.5rem; }
    .empty a { color: #3b82f6; text-decoration: none; font-weight: 600; }

    .loading-state { display: flex; flex-direction: column; align-items: center; padding: 5rem; gap: 1rem; color: #94a3b8; }
    .spinner-ring {
      width: 36px; height: 36px; border: 3px solid #e2e8f0;
      border-top-color: #3b82f6; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Tester Analytics */
    .section-header { margin: 2rem 0 1rem; }
    .section-header h2 { font-size: 1.2rem; font-weight: 800; color: #0f172a; margin: 0 0 0.2rem; }
    .section-header p { color: #64748b; font-size: 0.875rem; margin: 0; }
    .tester-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .tester-card { background: white; border-radius: 12px; padding: 1.25rem; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
    .tester-card-top { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
    .tester-avatar { width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg,#10b981,#059669); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem; flex-shrink: 0; }
    .tester-name { font-size: 0.95rem; font-weight: 700; color: #0f172a; }
    .tester-sub { font-size: 0.78rem; color: #64748b; }
    .tester-total { margin-left: auto; font-size: 1.8rem; font-weight: 800; color: #3b82f6; }
    .tester-stats { display: flex; gap: 1rem; margin-bottom: 0.75rem; }
    .tstat { display: flex; align-items: center; gap: 0.35rem; font-size: 0.8rem; color: #64748b; }
    .tstat strong { color: #0f172a; }
    .tstat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .tester-bar { display: flex; height: 6px; border-radius: 3px; overflow: hidden; background: #f1f5f9; }
    .tbar-fill { height: 100%; transition: width 0.6s ease; }
    .empty-testers { text-align: center; padding: 2rem; color: #94a3b8; font-size: 0.9rem; }
    .count-pill { background: #ede9fe; color: #7c3aed; padding: 2px 10px; border-radius: 20px; font-size: 0.78rem; font-weight: 700; }
    .reporter-cell { display: flex; align-items: center; gap: 0.6rem; }
    .reporter-avatar { width: 30px; height: 30px; border-radius: 7px; background: linear-gradient(135deg,#10b981,#059669); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; flex-shrink: 0; }
    .reporter-name { font-size: 0.85rem; font-weight: 600; color: #0f172a; }
    .reporter-email { font-size: 0.72rem; color: #94a3b8; }

    @media (max-width: 1100px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .charts-row { grid-template-columns: 1fr; } .tester-cards { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('priorityChart') priorityChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('testerChart') testerChartRef!: ElementRef<HTMLCanvasElement>;

  data: Dashboard | null = null;
  private chartsReady = false;

  constructor(public auth: AuthService, private bugService: BugService) {}

  ngOnInit() {
    this.bugService.getDashboard().subscribe(d => {
      this.data = d;
      if (this.chartsReady) this.buildCharts();
    });
  }

  ngAfterViewInit() {
    this.chartsReady = true;
    if (this.data) this.buildCharts();
  }

  pct(val: number): string {
    if (!this.data || this.data.total === 0) return '0%';
    return Math.round((val / this.data.total) * 100) + '%';
  }

  tPct(val: number, total: number): string {
    if (total === 0) return '0%';
    return Math.round((val / total) * 100) + '%';
  }

  private buildCharts() {
    if (!this.data) return;
    setTimeout(() => {
      new Chart(this.statusChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Open', 'In Progress', 'Fixed', 'Closed'],
          datasets: [{
            data: [this.data!.open, this.data!.inProgress, this.data!.fixed, this.data!.closed],
            backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#94a3b8'],
            borderWidth: 0, hoverOffset: 4
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'right', labels: { padding: 16, font: { size: 12 } } } },
          cutout: '65%'
        }
      });

      new Chart(this.priorityChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: ['Critical', 'High', 'Medium', 'Low'],
          datasets: [{
            data: [this.data!.critical, this.data!.high,
                   this.data!.total - this.data!.critical - this.data!.high,
                   0],
            backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'],
            borderRadius: 6, borderSkipped: false
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { stepSize: 1 } },
            x: { grid: { display: false } }
          }
        }
      });

      // Tester chart — Admin only
      if (this.auth.getRole() === 'Admin' && this.data!.bugsByTester?.length && this.testerChartRef) {
        new Chart(this.testerChartRef.nativeElement, {
          type: 'bar',
          data: {
            labels: this.data!.bugsByTester.map(t => t.testerName),
            datasets: [
              {
                label: 'Open',
                data: this.data!.bugsByTester.map(t => t.open),
                backgroundColor: '#ef4444', borderRadius: 4, borderSkipped: false
              },
              {
                label: 'Fixed',
                data: this.data!.bugsByTester.map(t => t.fixed),
                backgroundColor: '#10b981', borderRadius: 4, borderSkipped: false
              },
              {
                label: 'Closed',
                data: this.data!.bugsByTester.map(t => t.closed),
                backgroundColor: '#64748b', borderRadius: 4, borderSkipped: false
              }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'top', labels: { padding: 16, font: { size: 12 } } } },
            scales: {
              x: { stacked: true, grid: { display: false } },
              y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { stepSize: 1 } }
            }
          }
        });
      }
    }, 100);
  }
}
