import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { forkJoin } from 'rxjs';
import { DashboardService } from '../../services/dashboard.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import {
  DashboardMaintenanceSummary,
  DashboardOccupancy,
  DashboardSummary
} from '../../models/dashboard.model';
import { Lease } from '../../models/lease.model';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1 text-dark">Portfolio Overview</h4>
        <p class="text-muted mb-0 small">Real-time property occupancy, lease lifecycle, and maintenance analytics</p>
      </div>
      <div class="d-flex align-items-center gap-2">
        <label class="small text-muted fw-medium mb-0">Expiry Window:</label>
        <select class="form-select form-select-sm" style="width: 130px;" [(ngModel)]="expiringDays" (change)="reloadExpiringLeases()">
          <option [ngValue]="30">Next 30 Days</option>
          <option [ngValue]="45">Next 45 Days</option>
          <option [ngValue]="60">Next 60 Days</option>
          <option [ngValue]="90">Next 90 Days</option>
        </select>
        <button class="btn btn-sm btn-navy" (click)="loadDashboard()" [disabled]="loading">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>
    </div>

    @if (loading) {
      <div class="saas-card p-5 text-center">
        <div class="spinner-border text-primary mb-2" role="status"></div>
        <div class="text-muted small">Loading live portfolio metrics...</div>
      </div>
    } @else if (summary) {
      <!-- 8 Summary KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Total Properties</div>
                <div class="fs-3 fw-bold mt-1">{{ summary.totalProperties }}</div>
              </div>
              <span class="kpi-icon bg-primary-subtle text-primary"><i class="bi bi-buildings"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Total Rental Units</div>
                <div class="fs-3 fw-bold mt-1">{{ summary.totalRentalUnits }}</div>
              </div>
              <span class="kpi-icon bg-info-subtle text-info-emphasis"><i class="bi bi-door-open"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Occupied Units</div>
                <div class="fs-3 fw-bold mt-1 text-success">{{ summary.occupiedUnits }}</div>
              </div>
              <span class="kpi-icon bg-success-subtle text-success"><i class="bi bi-check2-circle"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Vacant Units</div>
                <div class="fs-3 fw-bold mt-1 text-primary">{{ summary.vacantUnits }}</div>
              </div>
              <span class="kpi-icon bg-primary-subtle text-primary"><i class="bi bi-house-door"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Active Leases</div>
                <div class="fs-3 fw-bold mt-1">{{ summary.activeLeases }}</div>
              </div>
              <span class="kpi-icon bg-success-subtle text-success"><i class="bi bi-file-earmark-check"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Expiring Leases</div>
                <div class="fs-3 fw-bold mt-1 text-warning-emphasis">{{ expiringLeases.length }}</div>
              </div>
              <span class="kpi-icon bg-warning-subtle text-warning-emphasis"><i class="bi bi-calendar-event"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Registered Tenants</div>
                <div class="fs-3 fw-bold mt-1">{{ summary.totalRegisteredTenants }}</div>
              </div>
              <span class="kpi-icon bg-secondary-subtle text-secondary"><i class="bi bi-people"></i></span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-3">
          <div class="saas-card p-3 h-100 kpi-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-muted small fw-medium">Pending Maintenance</div>
                <div class="fs-3 fw-bold mt-1 text-danger">{{ summary.pendingMaintenanceRequests }}</div>
              </div>
              <span class="kpi-icon bg-danger-subtle text-danger"><i class="bi bi-tools"></i></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Dashboard Charts -->
      <div class="row g-3 mb-4">
        <div class="col-12 col-lg-6 col-xl-3">
          <div class="saas-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Occupied vs Vacant Units</h6>
            <div class="chart-box">
              <canvas #occupancyChart></canvas>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-6 col-xl-3">
          <div class="saas-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Properties by Type</h6>
            <div class="chart-box">
              <canvas #propertyTypeChart></canvas>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-6 col-xl-3">
          <div class="saas-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Lease Status Distribution</h6>
            <div class="chart-box">
              <canvas #leaseStatusChart></canvas>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-6 col-xl-3">
          <div class="saas-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Maintenance by Status</h6>
            <div class="chart-box">
              <canvas #maintenanceStatusChart></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- 3 Dashboard Tables -->
      <div class="row g-3">
        <div class="col-12 col-xl-6">
          <div class="saas-card overflow-hidden h-100">
            <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 class="fw-semibold mb-0">Recently Created Leases</h6>
              <a routerLink="/leases" class="small text-decoration-none fw-medium">View all</a>
            </div>
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Lease #</th>
                    <th>Unit</th>
                    <th>Tenant</th>
                    <th>Rent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (lease of summary.recentLeases; track lease.leaseId) {
                    <tr>
                      <td class="fw-semibold">{{ lease.leaseNumber }}</td>
                      <td>{{ lease.propertyName }} · {{ lease.unitNumber }}</td>
                      <td>{{ lease.tenantName }}</td>
                      <td>{{ lease.monthlyRent | currency }}</td>
                      <td><app-status-badge [value]="lease.leaseStatus" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="text-center text-muted py-4">No leases found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-12 col-xl-6">
          <div class="saas-card overflow-hidden h-100">
            <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 class="fw-semibold mb-0">Leases Expiring Soon ({{ expiringDays }}d)</h6>
              <a routerLink="/leases" class="small text-decoration-none fw-medium">Manage leases</a>
            </div>
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Lease #</th>
                    <th>Unit</th>
                    <th>Tenant</th>
                    <th>End Date</th>
                  </tr>
                </thead>
                <tbody>
                  @for (lease of expiringLeases; track lease.leaseId) {
                    <tr>
                      <td class="fw-semibold">{{ lease.leaseNumber }}</td>
                      <td>{{ lease.propertyName }} · {{ lease.unitNumber }}</td>
                      <td>{{ lease.tenantName }}</td>
                      <td class="text-danger fw-medium">{{ lease.endDate }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="text-center text-muted py-4">No leases expiring in the next {{ expiringDays }} days.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-12">
          <div class="saas-card overflow-hidden">
            <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 class="fw-semibold mb-0">Recent Maintenance Requests</h6>
              <a routerLink="/maintenance" class="small text-decoration-none fw-medium">View all requests</a>
            </div>
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Property / Unit</th>
                    <th>Tenant</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (req of maintenanceSummary?.recentRequests ?? []; track req.requestId) {
                    <tr>
                      <td>{{ req.requestDate }}</td>
                      <td>{{ req.propertyName }} · {{ req.unitNumber }}</td>
                      <td>{{ req.tenantName }}</td>
                      <td>{{ req.issueCategory }}</td>
                      <td><app-status-badge [value]="req.priority" /></td>
                      <td><app-status-badge [value]="req.status" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" class="text-center text-muted py-4">No maintenance requests found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .kpi-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.15rem;
    }
    .chart-box {
      position: relative;
      height: 220px;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('occupancyChart') occupancyChartRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('propertyTypeChart') propertyTypeChartRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('leaseStatusChart') leaseStatusChartRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('maintenanceStatusChart') maintenanceStatusChartRef?: ElementRef<HTMLCanvasElement>;

  loading = true;
  expiringDays = 45;
  summary: DashboardSummary | null = null;
  occupancy: DashboardOccupancy | null = null;
  expiringLeases: Lease[] = [];
  maintenanceSummary: DashboardMaintenanceSummary | null = null;

  private charts: Chart[] = [];

  constructor(
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  loadDashboard(): void {
    this.loading = true;
    forkJoin({
      summary: this.dashboardService.getSummary(),
      occupancy: this.dashboardService.getOccupancy(),
      expiring: this.dashboardService.getExpiringLeases(this.expiringDays),
      maintenance: this.dashboardService.getMaintenanceSummary()
    }).subscribe({
      next: ({ summary, occupancy, expiring, maintenance }) => {
        this.summary = summary;
        this.occupancy = occupancy;
        this.expiringLeases = expiring;
        this.maintenanceSummary = maintenance;
        this.loading = false;
        setTimeout(() => this.renderCharts(), 0);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err, 'Failed to load dashboard data.'));
      }
    });
  }

  reloadExpiringLeases(): void {
    this.dashboardService.getExpiringLeases(this.expiringDays).subscribe({
      next: (leases) => {
        this.expiringLeases = leases;
      },
      error: (err) => this.toastService.showError(extractApiErrorMessage(err))
    });
  }

  private destroyCharts(): void {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
  }

  private renderCharts(): void {
    this.destroyCharts();
    if (!this.occupancy || !this.maintenanceSummary) return;

    if (this.occupancyChartRef?.nativeElement) {
      this.charts.push(new Chart(this.occupancyChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Occupied', 'Vacant', 'Under Maintenance'],
          datasets: [{
            data: [
              this.occupancy.occupiedUnits,
              this.occupancy.vacantUnits,
              this.occupancy.underMaintenanceUnits
            ],
            backgroundColor: ['#10b981', '#0f2942', '#f59e0b'],
            borderWidth: 0
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      }));
    }

    if (this.propertyTypeChartRef?.nativeElement) {
      this.charts.push(new Chart(this.propertyTypeChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.occupancy.propertiesByType.map(p => p.label),
          datasets: [{
            label: 'Properties',
            data: this.occupancy.propertiesByType.map(p => p.count),
            backgroundColor: '#163a5f',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      }));
    }

    if (this.leaseStatusChartRef?.nativeElement) {
      this.charts.push(new Chart(this.leaseStatusChartRef.nativeElement, {
        type: 'pie',
        data: {
          labels: this.occupancy.leaseStatusDistribution.map(l => l.label),
          datasets: [{
            data: this.occupancy.leaseStatusDistribution.map(l => l.count),
            backgroundColor: ['#10b981', '#64748b', '#ef4444', '#3b82f6'],
            borderWidth: 0
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      }));
    }

    if (this.maintenanceStatusChartRef?.nativeElement) {
      this.charts.push(new Chart(this.maintenanceStatusChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.maintenanceSummary.byStatus.map(m => m.label.replace('_', ' ')),
          datasets: [{
            label: 'Requests',
            data: this.maintenanceSummary.byStatus.map(m => m.count),
            backgroundColor: ['#ef4444', '#3b82f6', '#f59e0b', '#10b981'],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      }));
    }
  }
}
