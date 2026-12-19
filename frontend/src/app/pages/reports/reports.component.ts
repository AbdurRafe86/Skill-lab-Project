import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { Property } from '../../models/property.model';
import { Lease } from '../../models/lease.model';
import { DashboardMaintenanceSummary } from '../../models/dashboard.model';
import { PropertyService } from '../../services/property.service';
import { LeaseService } from '../../services/lease.service';
import { DashboardService } from '../../services/dashboard.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="fw-bold mb-1">Operational Reports</h4>
        <p class="text-muted mb-0 small">Portfolio occupancy rates, monthly recurring rent, and maintenance breakdown</p>
      </div>
      <button class="btn btn-sm btn-navy" (click)="loadReports()"><i class="bi bi-arrow-clockwise me-1"></i>Refresh</button>
    </div>

    @if (loading) {
      <div class="saas-card p-5 text-center"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="saas-card p-3">
            <div class="text-muted small">Active Monthly Rent Roll</div>
            <div class="fs-3 fw-bold text-success mt-1">{{ totalActiveMonthlyRent | currency }}</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="saas-card p-3">
            <div class="text-muted small">Security Deposits Held (Active)</div>
            <div class="fs-3 fw-bold text-primary mt-1">{{ totalActiveDeposits | currency }}</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="saas-card p-3">
            <div class="text-muted small">Portfolio Occupancy Rate</div>
            <div class="fs-3 fw-bold mt-1">{{ overallOccupancyRate | number:'1.0-1' }}%</div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-7">
          <div class="saas-card overflow-hidden h-100">
            <div class="p-3 border-bottom fw-semibold">Property Occupancy Breakdown</div>
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr><th>Property</th><th>Type</th><th>City</th><th>Occupied / Total</th><th>Rate</th></tr>
                </thead>
                <tbody>
                  @for (p of properties; track p.propertyId) {
                    <tr>
                      <td class="fw-semibold">{{ p.propertyName }}</td>
                      <td>{{ p.propertyType }}</td>
                      <td>{{ p.city }}</td>
                      <td>{{ p.occupiedUnits ?? 0 }} / {{ p.totalUnits ?? 0 }}</td>
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          <div class="progress flex-grow-1" style="height: 6px;">
                            <div class="progress-bar bg-success" [style.width.%]="occupancyPct(p)"></div>
                          </div>
                          <span class="small fw-medium">{{ occupancyPct(p) | number:'1.0-0' }}%</span>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="saas-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Maintenance Priority Breakdown</h6>
            @for (item of maintenance?.byPriority ?? []; track item.label) {
              <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span class="fw-medium">{{ item.label }}</span>
                <span class="badge bg-light text-dark border">{{ item.count }} requests</span>
              </div>
            }
            <h6 class="fw-semibold mt-4 mb-3">Maintenance Status Breakdown</h6>
            @for (item of maintenance?.byStatus ?? []; track item.label) {
              <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span class="fw-medium">{{ item.label.replace('_', ' ') }}</span>
                <span class="badge bg-light text-dark border">{{ item.count }} requests</span>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class ReportsComponent implements OnInit {
  loading = true;
  properties: Property[] = [];
  leases: Lease[] = [];
  maintenance: DashboardMaintenanceSummary | null = null;

  constructor(
    private propertyService: PropertyService,
    private leaseService: LeaseService,
    private dashboardService: DashboardService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  get totalActiveMonthlyRent(): number {
    return this.leases
      .filter(l => l.leaseStatus === 'ACTIVE')
      .reduce((sum, l) => sum + Number(l.monthlyRent || 0), 0);
  }

  get totalActiveDeposits(): number {
    return this.leases
      .filter(l => l.leaseStatus === 'ACTIVE')
      .reduce((sum, l) => sum + Number(l.depositAmount || 0), 0);
  }

  get overallOccupancyRate(): number {
    const total = this.properties.reduce((s, p) => s + (p.totalUnits ?? 0), 0);
    const occupied = this.properties.reduce((s, p) => s + (p.occupiedUnits ?? 0), 0);
    return total > 0 ? (occupied / total) * 100 : 0;
  }

  occupancyPct(p: Property): number {
    const total = p.totalUnits ?? 0;
    const occ = p.occupiedUnits ?? 0;
    return total > 0 ? (occ / total) * 100 : 0;
  }

  loadReports(): void {
    this.loading = true;
    forkJoin({
      properties: this.propertyService.getAll(),
      leases: this.leaseService.getAll(),
      maintenance: this.dashboardService.getMaintenanceSummary()
    }).subscribe({
      next: ({ properties, leases, maintenance }) => {
        this.properties = properties;
        this.leases = leases;
        this.maintenance = maintenance;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
