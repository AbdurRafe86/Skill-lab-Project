import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Lease, LeaseStatus } from '../../models/lease.model';
import { Property } from '../../models/property.model';
import { RentalUnit } from '../../models/rental-unit.model';
import { Tenant } from '../../models/tenant.model';
import { LeaseService } from '../../services/lease.service';
import { PropertyService } from '../../services/property.service';
import { UnitService } from '../../services/unit.service';
import { TenantService } from '../../services/tenant.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-leases',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">Lease Management</h4>
        <p class="text-muted mb-0 small">Create, renew, and terminate leases with automatic overlap protection & unit sync</p>
      </div>
      <button class="btn btn-navy" (click)="openCreateModal()">
        <i class="bi bi-file-earmark-plus me-1"></i>Create Lease
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="saas-card p-3 mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-3">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
            <input type="text" class="form-control" placeholder="Search lease #..." [(ngModel)]="searchTerm">
          </div>
        </div>
        <div class="col-6 col-md-3">
          <select class="form-select form-select-sm" [(ngModel)]="propertyFilter">
            <option value="">All Properties</option>
            @for (prop of properties; track prop.propertyId) {
              <option [value]="prop.propertyId">{{ prop.propertyName }}</option>
            }
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select form-select-sm" [(ngModel)]="tenantFilter">
            <option value="">All Tenants</option>
            @for (t of tenants; track t.tenantId) {
              <option [value]="t.tenantId">{{ t.fullName }}</option>
            }
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select form-select-sm" [(ngModel)]="statusFilter">
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="UPCOMING">UPCOMING</option>
            <option value="EXPIRED">EXPIRED</option>
            <option value="TERMINATED">TERMINATED</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <div class="form-check form-switch mb-0 small">
            <input class="form-check-input" type="checkbox" id="expiringOnly" [(ngModel)]="expiringSoonOnly">
            <label class="form-check-label" for="expiringOnly">Expiring (45d)</label>
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="saas-card overflow-hidden">
      @if (loading) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted small">Loading leases...</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Lease #</th>
                <th>Property & Unit</th>
                <th>Tenant</th>
                <th>Term</th>
                <th>Rent / Deposit</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (lease of filteredLeases; track lease.leaseId) {
                <tr>
                  <td class="fw-semibold text-primary">{{ lease.leaseNumber }}</td>
                  <td>
                    <div class="fw-medium">{{ lease.propertyName }}</div>
                    <div class="small text-muted">Unit {{ lease.unitNumber }}</div>
                  </td>
                  <td>
                    <div class="fw-medium">{{ lease.tenantName }}</div>
                    <div class="small text-muted">{{ lease.tenantCode }}</div>
                  </td>
                  <td class="small">
                    <div>{{ lease.startDate }}</div>
                    <div class="text-muted">to {{ lease.endDate }}</div>
                  </td>
                  <td>
                    <div class="fw-semibold">{{ lease.monthlyRent | currency }}</div>
                    <div class="small text-muted">Dep: {{ lease.depositAmount | currency }}</div>
                  </td>
                  <td><app-status-badge [value]="lease.leaseStatus" /></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Details" (click)="viewingLease = lease">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditModal(lease)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    @if (lease.leaseStatus === 'ACTIVE' || lease.leaseStatus === 'EXPIRED') {
                      <button class="btn btn-sm btn-outline-success me-1" title="Renew Lease" (click)="openRenewModal(lease)">
                        <i class="bi bi-arrow-repeat"></i>
                      </button>
                    }
                    @if (lease.leaseStatus === 'ACTIVE') {
                      <button class="btn btn-sm btn-outline-warning me-1" title="Terminate Lease" (click)="terminatingLease = lease">
                        <i class="bi bi-x-circle"></i>
                      </button>
                    }
                    @if (lease.leaseStatus !== 'ACTIVE') {
                      <button class="btn btn-sm btn-outline-danger" title="Delete Lease" (click)="deletingLease = lease">
                        <i class="bi bi-trash"></i>
                      </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center text-muted py-4">No leases match your filters.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Create / Edit / Renew Modal -->
    @if (showFormModal) {
      <div class="modal-backdrop-custom" (click)="showFormModal = false">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ modalTitle }}</h5>
            <button type="button" class="btn-close" (click)="showFormModal = false"></button>
          </div>

          <form [formGroup]="leaseForm" (ngSubmit)="saveLease()">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Lease Number *</label>
                <input type="text" class="form-control" formControlName="leaseNumber" placeholder="LSE-2026-020">
                @if (isInvalid('leaseNumber')) {
                  <div class="text-danger small mt-1">Lease number is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Lease Status *</label>
                <select class="form-select" formControlName="leaseStatus">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="UPCOMING">UPCOMING</option>
                  @if (editingId) {
                    <option value="EXPIRED">EXPIRED</option>
                    <option value="TERMINATED">TERMINATED</option>
                  }
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Property *</label>
                <select class="form-select" formControlName="propertyId" (change)="onPropertyChanged()">
                  <option [ngValue]="null">Select property...</option>
                  @for (prop of properties; track prop.propertyId) {
                    <option [ngValue]="prop.propertyId">{{ prop.propertyName }}</option>
                  }
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Rental Unit *</label>
                <select class="form-select" formControlName="unitId" (change)="onUnitChanged()">
                  <option [ngValue]="null">Select eligible unit...</option>
                  @for (u of availableUnitsForSelectedProperty; track u.unitId) {
                    <option [ngValue]="u.unitId">
                      {{ u.unitNumber }} ({{ u.unitStatus }} · {{ u.monthlyRent | currency }}/mo)
                    </option>
                  }
                </select>
                @if (isInvalid('unitId')) {
                  <div class="text-danger small mt-1">Rental unit is required.</div>
                }
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Tenant *</label>
                <select class="form-select" formControlName="tenantId">
                  <option [ngValue]="null">Select tenant...</option>
                  @for (t of tenants; track t.tenantId) {
                    <option [ngValue]="t.tenantId">{{ t.fullName }} ({{ t.tenantCode }})</option>
                  }
                </select>
                @if (isInvalid('tenantId')) {
                  <div class="text-danger small mt-1">Tenant is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Start Date *</label>
                <input type="date" class="form-control" formControlName="startDate">
                @if (isInvalid('startDate')) {
                  <div class="text-danger small mt-1">Start date is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">End Date *</label>
                <input type="date" class="form-control" formControlName="endDate">
                @if (isInvalid('endDate')) {
                  <div class="text-danger small mt-1">End date is required.</div>
                }
              </div>
              @if (hasDateOrderError) {
                <div class="col-12">
                  <div class="alert alert-danger py-2 px-3 small mb-0">Start date must be strictly before end date.</div>
                </div>
              }
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Monthly Rent ($) *</label>
                <input type="number" step="0.01" class="form-control" formControlName="monthlyRent">
                @if (isInvalid('monthlyRent')) {
                  <div class="text-danger small mt-1">Monthly rent must be greater than zero.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Deposit Amount ($) *</label>
                <input type="number" step="0.01" class="form-control" formControlName="depositAmount">
                @if (isInvalid('depositAmount')) {
                  <div class="text-danger small mt-1">Deposit cannot be negative.</div>
                }
              </div>
            </div>

            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light border" (click)="showFormModal = false">Cancel</button>
              <button type="submit" class="btn btn-navy" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Lease' : 'Save Lease') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Details Modal -->
    @if (viewingLease) {
      <div class="modal-backdrop-custom" (click)="viewingLease = null">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Lease {{ viewingLease.leaseNumber }}</h5>
            <button type="button" class="btn-close" (click)="viewingLease = null"></button>
          </div>
          <div class="row g-3 small">
            <div class="col-6"><span class="text-muted d-block">Property</span><strong>{{ viewingLease.propertyName }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Rental Unit</span><strong>{{ viewingLease.unitNumber }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Tenant</span><strong>{{ viewingLease.tenantName }} ({{ viewingLease.tenantCode }})</strong></div>
            <div class="col-6"><span class="text-muted d-block">Status</span><app-status-badge [value]="viewingLease.leaseStatus" /></div>
            <div class="col-6"><span class="text-muted d-block">Start Date</span><strong>{{ viewingLease.startDate }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">End Date</span><strong>{{ viewingLease.endDate }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Monthly Rent</span><strong>{{ viewingLease.monthlyRent | currency }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Deposit Amount</span><strong>{{ viewingLease.depositAmount | currency }}</strong></div>
          </div>
          <div class="text-end mt-4">
            <button class="btn btn-navy" (click)="viewingLease = null">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!terminatingLease"
      title="Terminate Lease"
      [message]="'Terminate lease ' + (terminatingLease?.leaseNumber || '') + '? The unit status will be recalculated automatically.'"
      confirmLabel="Terminate Lease"
      (confirmed)="executeTerminate()"
      (cancelled)="terminatingLease = null" />

    <app-confirm-dialog
      [open]="!!deletingLease"
      title="Delete Lease"
      [message]="'Permanently delete lease ' + (deletingLease?.leaseNumber || '') + '?'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deletingLease = null" />
  `
})
export class LeasesComponent implements OnInit {
  leases: Lease[] = [];
  properties: Property[] = [];
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];

  loading = true;
  saving = false;

  searchTerm = '';
  propertyFilter = '';
  tenantFilter = '';
  statusFilter = '';
  expiringSoonOnly = false;

  showFormModal = false;
  editingId: number | null = null;
  renewMode = false;
  viewingLease: Lease | null = null;
  terminatingLease: Lease | null = null;
  deletingLease: Lease | null = null;

  leaseForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private leaseService: LeaseService,
    private propertyService: PropertyService,
    private unitService: UnitService,
    private tenantService: TenantService,
    private toastService: ToastService
  ) {
    this.leaseForm = this.fb.group({
      leaseNumber: ['', [Validators.required, Validators.maxLength(40)]],
      propertyId: [null, Validators.required],
      unitId: [null, Validators.required],
      tenantId: [null, Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      monthlyRent: [null, [Validators.required, Validators.min(0.01)]],
      depositAmount: [0, [Validators.required, Validators.min(0)]],
      leaseStatus: ['ACTIVE' as LeaseStatus, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  get modalTitle(): string {
    if (this.renewMode) return 'Renew Lease (Non-Overlapping Term)';
    return this.editingId ? 'Edit Lease' : 'Create New Lease';
  }

  get hasDateOrderError(): boolean {
    const start = this.leaseForm.get('startDate')?.value;
    const end = this.leaseForm.get('endDate')?.value;
    return !!start && !!end && start >= end;
  }

  get availableUnitsForSelectedProperty(): RentalUnit[] {
    const propId = this.leaseForm.get('propertyId')?.value;
    if (!propId) return [];
    const selectedUnitId = this.leaseForm.get('unitId')?.value;
    const status = this.leaseForm.get('leaseStatus')?.value;

    return this.units.filter(u => {
      if (u.propertyId !== propId) return false;
      // When editing/renewing or scheduling UPCOMING, keep the unit selectable; for new ACTIVE leases, show VACANT units.
      if (this.editingId || this.renewMode || status === 'UPCOMING') {
        return u.unitStatus !== 'UNDER_MAINTENANCE' || u.unitId === selectedUnitId;
      }
      return u.unitStatus === 'VACANT';
    });
  }

  get filteredLeases(): Lease[] {
    const term = this.searchTerm.trim().toLowerCase();
    const today = new Date();
    const cutoff = new Date();
    cutoff.setDate(today.getDate() + 45);

    return this.leases.filter(l => {
      const matchesSearch = !term || l.leaseNumber.toLowerCase().includes(term);
      const matchesProp = !this.propertyFilter || String(l.propertyId) === this.propertyFilter;
      const matchesTenant = !this.tenantFilter || String(l.tenantId) === this.tenantFilter;
      const matchesStatus = !this.statusFilter || l.leaseStatus === this.statusFilter;
      const matchesExpiring = !this.expiringSoonOnly || (
        l.leaseStatus === 'ACTIVE' &&
        new Date(l.endDate) >= today &&
        new Date(l.endDate) <= cutoff
      );
      return matchesSearch && matchesProp && matchesTenant && matchesStatus && matchesExpiring;
    });
  }

  loadAll(): void {
    this.loading = true;
    forkJoin({
      leases: this.leaseService.getAll(),
      properties: this.propertyService.getAll(),
      units: this.unitService.getAll(),
      tenants: this.tenantService.getAll()
    }).subscribe({
      next: ({ leases, properties, units, tenants }) => {
        this.leases = leases;
        this.properties = properties;
        this.units = units;
        this.tenants = tenants;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.renewMode = false;
    const todayStr = new Date().toISOString().slice(0, 10);
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);

    this.leaseForm.reset({
      leaseNumber: '',
      propertyId: null,
      unitId: null,
      tenantId: null,
      startDate: todayStr,
      endDate: nextYear.toISOString().slice(0, 10),
      monthlyRent: null,
      depositAmount: 0,
      leaseStatus: 'ACTIVE'
    });
    this.showFormModal = true;
  }

  openEditModal(lease: Lease): void {
    this.editingId = lease.leaseId ?? null;
    this.renewMode = false;
    this.leaseForm.reset({
      leaseNumber: lease.leaseNumber,
      propertyId: lease.propertyId ?? null,
      unitId: lease.unitId,
      tenantId: lease.tenantId,
      startDate: lease.startDate,
      endDate: lease.endDate,
      monthlyRent: lease.monthlyRent,
      depositAmount: lease.depositAmount,
      leaseStatus: lease.leaseStatus
    });
    this.showFormModal = true;
  }

  openRenewModal(lease: Lease): void {
    this.editingId = null;
    this.renewMode = true;

    const currentEnd = new Date(lease.endDate);
    const nextStart = new Date(currentEnd);
    nextStart.setDate(nextStart.getDate() + 1);
    const nextEnd = new Date(nextStart);
    nextEnd.setFullYear(nextEnd.getFullYear() + 1);

    this.leaseForm.reset({
      leaseNumber: `${lease.leaseNumber}-R`,
      propertyId: lease.propertyId ?? null,
      unitId: lease.unitId,
      tenantId: lease.tenantId,
      startDate: nextStart.toISOString().slice(0, 10),
      endDate: nextEnd.toISOString().slice(0, 10),
      monthlyRent: lease.monthlyRent,
      depositAmount: lease.depositAmount,
      leaseStatus: 'UPCOMING'
    });
    this.showFormModal = true;
  }

  onPropertyChanged(): void {
    this.leaseForm.patchValue({ unitId: null });
  }

  onUnitChanged(): void {
    const unitId = this.leaseForm.get('unitId')?.value;
    const unit = this.units.find(u => u.unitId === unitId);
    if (unit && !this.editingId) {
      this.leaseForm.patchValue({
        monthlyRent: unit.monthlyRent,
        depositAmount: unit.monthlyRent * 2
      });
    }
  }

  isInvalid(name: string): boolean {
    const ctrl = this.leaseForm.get(name);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  saveLease(): void {
    if (this.leaseForm.invalid || this.hasDateOrderError) {
      this.leaseForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const formVal = this.leaseForm.value;
    const payload: Lease = {
      leaseNumber: formVal.leaseNumber,
      unitId: formVal.unitId,
      tenantId: formVal.tenantId,
      startDate: formVal.startDate,
      endDate: formVal.endDate,
      monthlyRent: formVal.monthlyRent,
      depositAmount: formVal.depositAmount,
      leaseStatus: formVal.leaseStatus
    };

    const req$ = this.editingId
      ? this.leaseService.update(this.editingId, payload)
      : this.leaseService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showFormModal = false;
        this.toastService.showSuccess(this.editingId ? 'Lease updated.' : 'Lease created and unit status synchronized.');
        this.loadAll();
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  executeTerminate(): void {
    if (!this.terminatingLease?.leaseId) return;
    const payload: Lease = { ...this.terminatingLease, leaseStatus: 'TERMINATED' };
    this.leaseService.update(this.terminatingLease.leaseId, payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Lease terminated and unit occupancy recalculated.');
        this.terminatingLease = null;
        this.loadAll();
      },
      error: (err) => {
        this.terminatingLease = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  executeDelete(): void {
    if (!this.deletingLease?.leaseId) return;
    this.leaseService.delete(this.deletingLease.leaseId).subscribe({
      next: () => {
        this.toastService.showSuccess('Lease deleted.');
        this.deletingLease = null;
        this.loadAll();
      },
      error: (err) => {
        this.deletingLease = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
