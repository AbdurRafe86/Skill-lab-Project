import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Property } from '../../models/property.model';
import { RentalUnit, UnitStatus } from '../../models/rental-unit.model';
import { PropertyService } from '../../services/property.service';
import { UnitService } from '../../services/unit.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-units',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">Rental Unit Management</h4>
        <p class="text-muted mb-0 small">Manage unit inventory, rent pricing, and synchronized occupancy status</p>
      </div>
      <button class="btn btn-navy" (click)="openFormModal()">
        <i class="bi bi-plus-lg me-1"></i>Add Rental Unit
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="saas-card p-3 mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-4">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
            <input type="text" class="form-control" placeholder="Search unit # or property..." [(ngModel)]="searchTerm">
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
        <div class="col-6 col-md-3">
          <select class="form-select form-select-sm" [(ngModel)]="statusFilter">
            <option value="">All Occupancy Statuses</option>
            <option value="VACANT">Vacant</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="UNDER_MAINTENANCE">Under Maintenance</option>
          </select>
        </div>
        <div class="col-12 col-md-2 text-md-end small text-muted">
          {{ filteredUnits.length }} / {{ units.length }} units
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="saas-card overflow-hidden">
      @if (loading) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted small">Loading rental units...</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Unit #</th>
                <th>Property</th>
                <th>Floor</th>
                <th>Bedrooms</th>
                <th>Monthly Rent</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (unit of filteredUnits; track unit.unitId) {
                <tr>
                  <td class="fw-semibold text-primary">{{ unit.unitNumber }}</td>
                  <td>
                    <div class="fw-medium">{{ unit.propertyName }}</div>
                    <div class="small text-muted">{{ unit.propertyCode }}</div>
                  </td>
                  <td>Floor {{ unit.floor }}</td>
                  <td>{{ unit.bedrooms }}</td>
                  <td class="fw-semibold">{{ unit.monthlyRent | currency }}</td>
                  <td><app-status-badge [value]="unit.unitStatus" /></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Details" (click)="viewingUnit = unit">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openFormModal(unit)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="deletingUnit = unit">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center text-muted py-4">No rental units found.</td></tr>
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
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Rental Unit' : 'Add Rental Unit' }}</h5>
            <button type="button" class="btn-close" (click)="showFormModal = false"></button>
          </div>
          <form [formGroup]="unitForm" (ngSubmit)="saveUnit()">
            <div class="row g-3">
              <div class="col-md-8">
                <label class="form-label small fw-semibold">Property *</label>
                <select class="form-select" formControlName="propertyId">
                  <option [ngValue]="null">Select property...</option>
                  @for (prop of properties; track prop.propertyId) {
                    <option [ngValue]="prop.propertyId">{{ prop.propertyName }} ({{ prop.propertyCode }})</option>
                  }
                </select>
                @if (isInvalid('propertyId')) {
                  <div class="text-danger small mt-1">Property is required.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Unit Number *</label>
                <input type="text" class="form-control" formControlName="unitNumber" placeholder="A-101">
                @if (isInvalid('unitNumber')) {
                  <div class="text-danger small mt-1">Unit number is required.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Floor *</label>
                <input type="number" class="form-control" formControlName="floor" min="0">
                @if (isInvalid('floor')) {
                  <div class="text-danger small mt-1">Valid floor (0+) is required.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Bedrooms *</label>
                <input type="number" class="form-control" formControlName="bedrooms" min="0">
                @if (isInvalid('bedrooms')) {
                  <div class="text-danger small mt-1">Bedrooms must be 0 or more.</div>
                }
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Monthly Rent ($) *</label>
                <input type="number" step="0.01" class="form-control" formControlName="monthlyRent" min="1">
                @if (isInvalid('monthlyRent')) {
                  <div class="text-danger small mt-1">Rent must be greater than zero.</div>
                }
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Unit Status *</label>
                <select class="form-select" formControlName="unitStatus">
                  <option value="VACANT">VACANT</option>
                  <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
                  <option value="OCCUPIED">OCCUPIED (Managed by Active Lease)</option>
                </select>
                <div class="form-text">Occupancy is synchronized with active leases; manual changes contradicting active leases will be rejected.</div>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light border" (click)="showFormModal = false">Cancel</button>
              <button type="submit" class="btn btn-navy" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Unit' : 'Create Unit') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Details Modal -->
    @if (viewingUnit) {
      <div class="modal-backdrop-custom" (click)="viewingUnit = null">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Unit {{ viewingUnit.unitNumber }}</h5>
            <button type="button" class="btn-close" (click)="viewingUnit = null"></button>
          </div>
          <div class="row g-3 small">
            <div class="col-6"><span class="text-muted d-block">Property</span><strong>{{ viewingUnit.propertyName }} ({{ viewingUnit.propertyCode }})</strong></div>
            <div class="col-6"><span class="text-muted d-block">Status</span><app-status-badge [value]="viewingUnit.unitStatus" /></div>
            <div class="col-4"><span class="text-muted d-block">Floor</span><strong>{{ viewingUnit.floor }}</strong></div>
            <div class="col-4"><span class="text-muted d-block">Bedrooms</span><strong>{{ viewingUnit.bedrooms }}</strong></div>
            <div class="col-4"><span class="text-muted d-block">Monthly Rent</span><strong>{{ viewingUnit.monthlyRent | currency }}</strong></div>
          </div>
          <div class="text-end mt-4">
            <button class="btn btn-navy" (click)="viewingUnit = null">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingUnit"
      title="Delete Rental Unit"
      [message]="'Delete unit ' + (deletingUnit?.unitNumber || '') + '? Allowed only when no lease or maintenance history exists.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deletingUnit = null" />
  `
})
export class UnitsComponent implements OnInit {
  properties: Property[] = [];
  units: RentalUnit[] = [];
  loading = true;
  saving = false;

  searchTerm = '';
  propertyFilter = '';
  statusFilter = '';

  showFormModal = false;
  editingId: number | null = null;
  viewingUnit: RentalUnit | null = null;
  deletingUnit: RentalUnit | null = null;

  unitForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private unitService: UnitService,
    private propertyService: PropertyService,
    private toastService: ToastService
  ) {
    this.unitForm = this.fb.group({
      propertyId: [null, Validators.required],
      unitNumber: ['', [Validators.required, Validators.maxLength(30)]],
      floor: [1, [Validators.required, Validators.min(0)]],
      bedrooms: [1, [Validators.required, Validators.min(0)]],
      monthlyRent: [1500, [Validators.required, Validators.min(0.01)]],
      unitStatus: ['VACANT' as UnitStatus, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  get filteredUnits(): RentalUnit[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.units.filter(u => {
      const matchesProp = !this.propertyFilter || String(u.propertyId) === this.propertyFilter;
      const matchesStatus = !this.statusFilter || u.unitStatus === this.statusFilter;
      const matchesSearch = !term ||
        u.unitNumber.toLowerCase().includes(term) ||
        (u.propertyName ?? '').toLowerCase().includes(term);
      return matchesProp && matchesStatus && matchesSearch;
    });
  }

  loadData(): void {
    this.loading = true;
    forkJoin({
      properties: this.propertyService.getAll(),
      units: this.unitService.getAll()
    }).subscribe({
      next: ({ properties, units }) => {
        this.properties = properties;
        this.units = units;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  openFormModal(unit?: RentalUnit): void {
    if (unit) {
      this.editingId = unit.unitId ?? null;
      this.unitForm.reset({
        propertyId: unit.propertyId,
        unitNumber: unit.unitNumber,
        floor: unit.floor,
        bedrooms: unit.bedrooms,
        monthlyRent: unit.monthlyRent,
        unitStatus: unit.unitStatus
      });
    } else {
      this.editingId = null;
      this.unitForm.reset({
        propertyId: null,
        unitNumber: '',
        floor: 1,
        bedrooms: 1,
        monthlyRent: 1500,
        unitStatus: 'VACANT'
      });
    }
    this.showFormModal = true;
  }

  isInvalid(name: string): boolean {
    const ctrl = this.unitForm.get(name);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  saveUnit(): void {
    if (this.unitForm.invalid) {
      this.unitForm.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload: RentalUnit = this.unitForm.value;
    const req$ = this.editingId
      ? this.unitService.update(this.editingId, payload)
      : this.unitService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showFormModal = false;
        this.toastService.showSuccess(this.editingId ? 'Rental unit updated.' : 'Rental unit created.');
        this.loadData();
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  executeDelete(): void {
    if (!this.deletingUnit?.unitId) return;
    this.unitService.delete(this.deletingUnit.unitId).subscribe({
      next: () => {
        this.toastService.showSuccess('Rental unit deleted.');
        this.deletingUnit = null;
        this.loadData();
      },
      error: (err) => {
        this.deletingUnit = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
