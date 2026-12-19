import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceStatus
} from '../../models/maintenance-request.model';
import { Property } from '../../models/property.model';
import { RentalUnit } from '../../models/rental-unit.model';
import { Tenant } from '../../models/tenant.model';
import { MaintenanceService } from '../../services/maintenance.service';
import { PropertyService } from '../../services/property.service';
import { UnitService } from '../../services/unit.service';
import { TenantService } from '../../services/tenant.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-maintenance',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">Maintenance Requests</h4>
        <p class="text-muted mb-0 small">Track work orders through OPEN → ASSIGNED → IN_PROGRESS → RESOLVED</p>
      </div>
      <button class="btn btn-navy" (click)="openCreateModal()">
        <i class="bi bi-wrench-adjustable me-1"></i>New Maintenance Request
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="saas-card p-3 mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-3">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
            <input type="text" class="form-control" placeholder="Search issue, unit, tenant..." [(ngModel)]="searchTerm">
          </div>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select form-select-sm" [(ngModel)]="priorityFilter">
            <option value="">All Priorities</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="URGENT">URGENT</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select form-select-sm" [(ngModel)]="statusFilter">
            <option value="">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>
        <div class="col-6 col-md-3">
          <select class="form-select form-select-sm" [(ngModel)]="propertyFilter" (change)="unitFilter = ''">
            <option value="">All Properties</option>
            @for (p of properties; track p.propertyId) {
              <option [value]="p.propertyId">{{ p.propertyName }}</option>
            }
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select form-select-sm" [(ngModel)]="unitFilter">
            <option value="">All Units</option>
            @for (u of filteredFilterUnits; track u.unitId) {
              <option [value]="u.unitId">{{ u.unitNumber }}</option>
            }
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="saas-card overflow-hidden">
      @if (loading) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted small">Loading maintenance requests...</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Property & Unit</th>
                <th>Tenant</th>
                <th>Issue</th>
                <th>Priority</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (req of filteredRequests; track req.requestId) {
                <tr>
                  <td class="text-nowrap">{{ req.requestDate }}</td>
                  <td>
                    <div class="fw-medium">{{ req.propertyName }}</div>
                    <div class="small text-muted">Unit {{ req.unitNumber }}</div>
                  </td>
                  <td>{{ req.tenantName }}</td>
                  <td>
                    <div class="fw-semibold">{{ req.issueCategory }}</div>
                    <div class="small text-muted text-truncate" style="max-width: 240px;">{{ req.description }}</div>
                  </td>
                  <td><app-status-badge [value]="req.priority" /></td>
                  <td><app-status-badge [value]="req.status" /></td>
                  <td class="text-end text-nowrap">
                    @if (nextStatus(req.status); as next) {
                      <button class="btn btn-sm btn-outline-success me-1" [title]="'Advance to ' + next" (click)="advanceStatus(req, next)">
                        <i class="bi bi-arrow-right-circle me-1"></i>{{ next.replace('_', ' ') }}
                      </button>
                    }
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Details" (click)="viewingRequest = req">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditModal(req)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="deletingRequest = req">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center text-muted py-4">No maintenance requests match your filters.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Create / Edit Modal -->
    @if (showFormModal) {
      <div class="modal-backdrop-custom" (click)="showFormModal = false">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ editingId ? 'Update Maintenance Request' : 'New Maintenance Request' }}</h5>
            <button type="button" class="btn-close" (click)="showFormModal = false"></button>
          </div>
          <form [formGroup]="requestForm" (ngSubmit)="saveRequest()">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Rental Unit *</label>
                <select class="form-select" formControlName="unitId">
                  <option [ngValue]="null">Select unit...</option>
                  @for (u of units; track u.unitId) {
                    <option [ngValue]="u.unitId">{{ u.propertyName }} · {{ u.unitNumber }}</option>
                  }
                </select>
                @if (isInvalid('unitId')) {
                  <div class="text-danger small mt-1">Rental unit is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Reporting Tenant *</label>
                <select class="form-select" formControlName="tenantId">
                  <option [ngValue]="null">Select tenant...</option>
                  @for (t of tenants; track t.tenantId) {
                    <option [ngValue]="t.tenantId">{{ t.fullName }} ({{ t.tenantCode }})</option>
                  }
                </select>
                @if (isInvalid('tenantId')) {
                  <div class="text-danger small mt-1">Reporting tenant is required.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Request Date *</label>
                <input type="date" class="form-control" formControlName="requestDate">
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Issue Category *</label>
                <input type="text" class="form-control" formControlName="issueCategory" placeholder="Plumbing, HVAC, Electrical...">
                @if (isInvalid('issueCategory')) {
                  <div class="text-danger small mt-1">Category is required.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Priority *</label>
                <select class="form-select" formControlName="priority">
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="URGENT">URGENT</option>
                </select>
              </div>
              @if (editingId) {
                <div class="col-md-12">
                  <label class="form-label small fw-semibold">Status *</label>
                  <select class="form-select" formControlName="status">
                    <option value="OPEN">OPEN</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                  <div class="form-text">Strict workflow: OPEN → ASSIGNED → IN_PROGRESS → RESOLVED</div>
                </div>
              }
              <div class="col-12">
                <label class="form-label small fw-semibold">Description *</label>
                <textarea class="form-control" rows="3" formControlName="description" placeholder="Describe the maintenance issue..."></textarea>
                @if (isInvalid('description')) {
                  <div class="text-danger small mt-1">Description is required.</div>
                }
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Resolution Notes</label>
                <textarea class="form-control" rows="2" formControlName="resolutionNotes" placeholder="Technician notes or resolution summary..."></textarea>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light border" (click)="showFormModal = false">Cancel</button>
              <button type="submit" class="btn btn-navy" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Request' : 'Submit Request') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Details Modal -->
    @if (viewingRequest) {
      <div class="modal-backdrop-custom" (click)="viewingRequest = null">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ viewingRequest.issueCategory }}</h5>
            <button type="button" class="btn-close" (click)="viewingRequest = null"></button>
          </div>
          <div class="row g-3 small">
            <div class="col-6"><span class="text-muted d-block">Property / Unit</span><strong>{{ viewingRequest.propertyName }} · {{ viewingRequest.unitNumber }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Tenant</span><strong>{{ viewingRequest.tenantName }}</strong></div>
            <div class="col-4"><span class="text-muted d-block">Request Date</span><strong>{{ viewingRequest.requestDate }}</strong></div>
            <div class="col-4"><span class="text-muted d-block">Priority</span><app-status-badge [value]="viewingRequest.priority" /></div>
            <div class="col-4"><span class="text-muted d-block">Status</span><app-status-badge [value]="viewingRequest.status" /></div>
            <div class="col-12"><span class="text-muted d-block">Description</span><div class="p-2 bg-light rounded mt-1">{{ viewingRequest.description }}</div></div>
            <div class="col-12"><span class="text-muted d-block">Resolution Notes</span><div class="p-2 bg-light rounded mt-1">{{ viewingRequest.resolutionNotes || 'No resolution notes recorded yet.' }}</div></div>
          </div>
          <div class="text-end mt-4">
            <button class="btn btn-navy" (click)="viewingRequest = null">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingRequest"
      title="Delete Maintenance Request"
      message="Are you sure you want to delete this maintenance request?"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deletingRequest = null" />
  `
})
export class MaintenanceComponent implements OnInit {
  requests: MaintenanceRequest[] = [];
  properties: Property[] = [];
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];

  loading = true;
  saving = false;

  searchTerm = '';
  priorityFilter = '';
  statusFilter = '';
  propertyFilter = '';
  unitFilter = '';

  showFormModal = false;
  editingId: number | null = null;
  viewingRequest: MaintenanceRequest | null = null;
  deletingRequest: MaintenanceRequest | null = null;

  requestForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private maintenanceService: MaintenanceService,
    private propertyService: PropertyService,
    private unitService: UnitService,
    private tenantService: TenantService,
    private toastService: ToastService
  ) {
    this.requestForm = this.fb.group({
      unitId: [null, Validators.required],
      tenantId: [null, Validators.required],
      requestDate: [new Date().toISOString().slice(0, 10), Validators.required],
      issueCategory: ['', [Validators.required, Validators.maxLength(80)]],
      description: ['', [Validators.required, Validators.maxLength(1000)]],
      priority: ['MEDIUM' as MaintenancePriority, Validators.required],
      status: ['OPEN' as MaintenanceStatus],
      resolutionNotes: ['']
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  get filteredFilterUnits(): RentalUnit[] {
    if (!this.propertyFilter) return this.units;
    return this.units.filter(u => String(u.propertyId) === this.propertyFilter);
  }

  get filteredRequests(): MaintenanceRequest[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.requests.filter(r => {
      const matchesSearch = !term ||
        r.issueCategory.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        (r.unitNumber ?? '').toLowerCase().includes(term) ||
        (r.tenantName ?? '').toLowerCase().includes(term);
      const matchesPriority = !this.priorityFilter || r.priority === this.priorityFilter;
      const matchesStatus = !this.statusFilter || r.status === this.statusFilter;
      const matchesProperty = !this.propertyFilter || String(r.propertyId) === this.propertyFilter;
      const matchesUnit = !this.unitFilter || String(r.unitId) === this.unitFilter;
      return matchesSearch && matchesPriority && matchesStatus && matchesProperty && matchesUnit;
    });
  }

  loadAll(): void {
    this.loading = true;
    forkJoin({
      requests: this.maintenanceService.getAll(),
      properties: this.propertyService.getAll(),
      units: this.unitService.getAll(),
      tenants: this.tenantService.getAll()
    }).subscribe({
      next: ({ requests, properties, units, tenants }) => {
        this.requests = requests;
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

  nextStatus(current: MaintenanceStatus): MaintenanceStatus | null {
    switch (current) {
      case 'OPEN': return 'ASSIGNED';
      case 'ASSIGNED': return 'IN_PROGRESS';
      case 'IN_PROGRESS': return 'RESOLVED';
      default: return null;
    }
  }

  advanceStatus(req: MaintenanceRequest, targetStatus: MaintenanceStatus): void {
    if (!req.requestId) return;
    const payload: MaintenanceRequest = { ...req, status: targetStatus };
    this.maintenanceService.update(req.requestId, payload).subscribe({
      next: () => {
        this.toastService.showSuccess(`Status updated to ${targetStatus}.`);
        this.loadAll();
      },
      error: (err) => this.toastService.showError(extractApiErrorMessage(err))
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.requestForm.reset({
      unitId: null,
      tenantId: null,
      requestDate: new Date().toISOString().slice(0, 10),
      issueCategory: '',
      description: '',
      priority: 'MEDIUM',
      status: 'OPEN',
      resolutionNotes: ''
    });
    this.showFormModal = true;
  }

  openEditModal(req: MaintenanceRequest): void {
    this.editingId = req.requestId ?? null;
    this.requestForm.reset({
      unitId: req.unitId,
      tenantId: req.tenantId,
      requestDate: req.requestDate,
      issueCategory: req.issueCategory,
      description: req.description,
      priority: req.priority,
      status: req.status,
      resolutionNotes: req.resolutionNotes ?? ''
    });
    this.showFormModal = true;
  }

  isInvalid(name: string): boolean {
    const ctrl = this.requestForm.get(name);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  saveRequest(): void {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload: MaintenanceRequest = this.requestForm.value;
    const req$ = this.editingId
      ? this.maintenanceService.update(this.editingId, payload)
      : this.maintenanceService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showFormModal = false;
        this.toastService.showSuccess(this.editingId ? 'Maintenance request updated.' : 'Maintenance request created.');
        this.loadAll();
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  executeDelete(): void {
    if (!this.deletingRequest?.requestId) return;
    this.maintenanceService.delete(this.deletingRequest.requestId).subscribe({
      next: () => {
        this.toastService.showSuccess('Maintenance request deleted.');
        this.deletingRequest = null;
        this.loadAll();
      },
      error: (err) => {
        this.deletingRequest = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
