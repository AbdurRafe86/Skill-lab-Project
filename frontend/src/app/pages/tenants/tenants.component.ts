import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Tenant } from '../../models/tenant.model';
import { Lease } from '../../models/lease.model';
import { MaintenanceRequest } from '../../models/maintenance-request.model';
import { TenantService } from '../../services/tenant.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-tenants',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">Tenant Directory</h4>
        <p class="text-muted mb-0 small">Register tenants, inspect lease history, and review maintenance tickets</p>
      </div>
      <button class="btn btn-navy" (click)="openFormModal()">
        <i class="bi bi-person-plus me-1"></i>Register Tenant
      </button>
    </div>

    <!-- Search Bar -->
    <div class="saas-card p-3 mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-6">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
            <input type="text" class="form-control" placeholder="Search by name, phone, email, or code..." [(ngModel)]="searchTerm">
          </div>
        </div>
        <div class="col-6 col-md-3">
          <select class="form-select form-select-sm" [(ngModel)]="activeFilter">
            <option value="">All Tenants</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>
        </div>
        <div class="col-6 col-md-3 text-md-end small text-muted">
          {{ filteredTenants.length }} of {{ tenants.length }} tenants
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="saas-card overflow-hidden">
      @if (loading) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted small">Loading tenants...</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Full Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (tenant of filteredTenants; track tenant.tenantId) {
                <tr>
                  <td class="fw-semibold text-primary">{{ tenant.tenantCode }}</td>
                  <td>
                    <div class="fw-semibold">{{ tenant.fullName }}</div>
                    <div class="small text-muted">{{ tenant.currentAddress }}</div>
                  </td>
                  <td>{{ tenant.phone }}</td>
                  <td>{{ tenant.email }}</td>
                  <td>
                    <span class="badge rounded-pill" [ngClass]="tenant.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'">
                      {{ tenant.active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Profile & History" (click)="openDetailsModal(tenant)">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openFormModal(tenant)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" [title]="tenant.active ? 'Deactivate' : 'Activate'" (click)="toggleActive(tenant)">
                      <i class="bi" [ngClass]="tenant.active ? 'bi-person-dash' : 'bi-person-check'"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="deletingTenant = tenant">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center text-muted py-4">No tenants found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Add / Edit Modal -->
    @if (showFormModal) {
      <div class="modal-backdrop-custom" (click)="showFormModal = false">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Tenant' : 'Register New Tenant' }}</h5>
            <button type="button" class="btn-close" (click)="showFormModal = false"></button>
          </div>
          <form [formGroup]="tenantForm" (ngSubmit)="saveTenant()">
            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Tenant Code *</label>
                <input type="text" class="form-control" formControlName="tenantCode" placeholder="TEN-1012">
                @if (isInvalid('tenantCode')) {
                  <div class="text-danger small mt-1">Tenant code is required.</div>
                }
              </div>
              <div class="col-md-8">
                <label class="form-label small fw-semibold">Full Name *</label>
                <input type="text" class="form-control" formControlName="fullName" placeholder="Full legal or company name">
                @if (isInvalid('fullName')) {
                  <div class="text-danger small mt-1">Full name is required (min 2 chars).</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Phone *</label>
                <input type="text" class="form-control" formControlName="phone" placeholder="+1-206-555-0199">
                @if (isInvalid('phone')) {
                  <div class="text-danger small mt-1">Enter a valid phone number (7-20 chars).</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Email *</label>
                <input type="email" class="form-control" formControlName="email" placeholder="name@example.com">
                @if (isInvalid('email')) {
                  <div class="text-danger small mt-1">Enter a valid email address.</div>
                }
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Current Address *</label>
                <input type="text" class="form-control" formControlName="currentAddress" placeholder="Current residential or business address">
                @if (isInvalid('currentAddress')) {
                  <div class="text-danger small mt-1">Address is required.</div>
                }
              </div>
              <div class="col-12">
                <div class="form-check form-switch">
                  <input class="form-check-input" type="checkbox" id="tenantActive" formControlName="active">
                  <label class="form-check-label fw-medium" for="tenantActive">Active Tenant</label>
                </div>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light border" (click)="showFormModal = false">Cancel</button>
              <button type="submit" class="btn btn-navy" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Tenant' : 'Register Tenant') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Complete Tenant Details Modal (with Lease & Maintenance History) -->
    @if (viewingTenant) {
      <div class="modal-backdrop-custom" (click)="viewingTenant = null">
        <div class="modal-panel modal-panel-lg p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 class="fw-bold mb-0">{{ viewingTenant.fullName }}</h5>
              <small class="text-muted">{{ viewingTenant.tenantCode }} · {{ viewingTenant.email }} · {{ viewingTenant.phone }}</small>
            </div>
            <button type="button" class="btn-close" (click)="viewingTenant = null"></button>
          </div>

          <div class="p-3 bg-light rounded-3 mb-3 small">
            <span class="text-muted">Address:</span> <strong>{{ viewingTenant.currentAddress }}</strong>
          </div>

          @if (loadingDetails) {
            <div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary"></div> Loading history...</div>
          } @else {
            <h6 class="fw-semibold mb-2">Lease History ({{ tenantLeases.length }})</h6>
            <div class="table-responsive mb-4">
              <table class="table table-sm table-bordered mb-0">
                <thead>
                  <tr><th>Lease #</th><th>Unit</th><th>Period</th><th>Monthly Rent</th><th>Status</th></tr>
                </thead>
                <tbody>
                  @for (l of tenantLeases; track l.leaseId) {
                    <tr>
                      <td class="fw-semibold">{{ l.leaseNumber }}</td>
                      <td>{{ l.propertyName }} · {{ l.unitNumber }}</td>
                      <td>{{ l.startDate }} to {{ l.endDate }}</td>
                      <td>{{ l.monthlyRent | currency }}</td>
                      <td><app-status-badge [value]="l.leaseStatus" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="text-center text-muted py-2">No lease history.</td></tr>
                  }
                </tbody>
              </table>
            </div>

            <h6 class="fw-semibold mb-2">Maintenance Requests ({{ tenantRequests.length }})</h6>
            <div class="table-responsive">
              <table class="table table-sm table-bordered mb-0">
                <thead>
                  <tr><th>Date</th><th>Unit</th><th>Category</th><th>Priority</th><th>Status</th></tr>
                </thead>
                <tbody>
                  @for (m of tenantRequests; track m.requestId) {
                    <tr>
                      <td>{{ m.requestDate }}</td>
                      <td>{{ m.propertyName }} · {{ m.unitNumber }}</td>
                      <td>{{ m.issueCategory }}</td>
                      <td><app-status-badge [value]="m.priority" /></td>
                      <td><app-status-badge [value]="m.status" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="text-center text-muted py-2">No maintenance requests.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          }

          <div class="text-end mt-4">
            <button class="btn btn-navy" (click)="viewingTenant = null">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingTenant"
      title="Delete Tenant"
      [message]="'Delete ' + (deletingTenant?.fullName || '') + '? Tenants with lease or maintenance history cannot be hard-deleted.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deletingTenant = null" />
  `
})
export class TenantsComponent implements OnInit {
  tenants: Tenant[] = [];
  loading = true;
  saving = false;
  searchTerm = '';
  activeFilter = '';

  showFormModal = false;
  editingId: number | null = null;
  viewingTenant: Tenant | null = null;
  deletingTenant: Tenant | null = null;
  loadingDetails = false;
  tenantLeases: Lease[] = [];
  tenantRequests: MaintenanceRequest[] = [];

  tenantForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private tenantService: TenantService,
    private toastService: ToastService
  ) {
    this.tenantForm = this.fb.group({
      tenantCode: ['', [Validators.required, Validators.maxLength(30)]],
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s\-()]{7,20}$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      currentAddress: ['', [Validators.required, Validators.maxLength(255)]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadTenants();
  }

  get filteredTenants(): Tenant[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.tenants.filter(t => {
      const matchesActive = !this.activeFilter || String(t.active) === this.activeFilter;
      const matchesSearch = !term ||
        t.fullName.toLowerCase().includes(term) ||
        t.phone.toLowerCase().includes(term) ||
        t.email.toLowerCase().includes(term) ||
        t.tenantCode.toLowerCase().includes(term);
      return matchesActive && matchesSearch;
    });
  }

  loadTenants(): void {
    this.loading = true;
    this.tenantService.getAll().subscribe({
      next: (data) => {
        this.tenants = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  openFormModal(tenant?: Tenant): void {
    if (tenant) {
      this.editingId = tenant.tenantId ?? null;
      this.tenantForm.reset({ ...tenant });
    } else {
      this.editingId = null;
      this.tenantForm.reset({
        tenantCode: '',
        fullName: '',
        phone: '',
        email: '',
        currentAddress: '',
        active: true
      });
    }
    this.showFormModal = true;
  }

  openDetailsModal(tenant: Tenant): void {
    this.viewingTenant = tenant;
    if (!tenant.tenantId) return;
    this.loadingDetails = true;
    forkJoin({
      leases: this.tenantService.getLeases(tenant.tenantId),
      requests: this.tenantService.getMaintenanceRequests(tenant.tenantId)
    }).subscribe({
      next: ({ leases, requests }) => {
        this.tenantLeases = leases;
        this.tenantRequests = requests;
        this.loadingDetails = false;
      },
      error: (err) => {
        this.loadingDetails = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  isInvalid(name: string): boolean {
    const ctrl = this.tenantForm.get(name);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  saveTenant(): void {
    if (this.tenantForm.invalid) {
      this.tenantForm.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload: Tenant = this.tenantForm.value;
    const req$ = this.editingId
      ? this.tenantService.update(this.editingId, payload)
      : this.tenantService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showFormModal = false;
        this.toastService.showSuccess(this.editingId ? 'Tenant updated.' : 'Tenant registered.');
        this.loadTenants();
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  toggleActive(tenant: Tenant): void {
    if (!tenant.tenantId) return;
    const updated: Tenant = { ...tenant, active: !tenant.active };
    this.tenantService.update(tenant.tenantId, updated).subscribe({
      next: () => {
        this.toastService.showSuccess(`Tenant ${updated.active ? 'activated' : 'deactivated'}.`);
        this.loadTenants();
      },
      error: (err) => this.toastService.showError(extractApiErrorMessage(err))
    });
  }

  executeDelete(): void {
    if (!this.deletingTenant?.tenantId) return;
    this.tenantService.delete(this.deletingTenant.tenantId).subscribe({
      next: () => {
        this.toastService.showSuccess('Tenant deleted.');
        this.deletingTenant = null;
        this.loadTenants();
      },
      error: (err) => {
        this.deletingTenant = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
