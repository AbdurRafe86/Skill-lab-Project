import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Property } from '../../models/property.model';
import { PropertyService } from '../../services/property.service';
import { ToastService } from '../../services/toast.service';
import { extractApiErrorMessage } from '../../services/api-error.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-properties',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">Property Management</h4>
        <p class="text-muted mb-0 small">Manage residential, commercial, villa, and office properties</p>
      </div>
      <button class="btn btn-navy" (click)="openFormModal()">
        <i class="bi bi-plus-lg me-1"></i>Add Property
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="saas-card p-3 mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-5">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
            <input type="text" class="form-control" placeholder="Search by code, name, city, or manager..." [(ngModel)]="searchTerm">
          </div>
        </div>
        <div class="col-12 col-md-4">
          <select class="form-select form-select-sm" [(ngModel)]="typeFilter">
            <option value="">All Property Types</option>
            @for (type of propertyTypes; track type) {
              <option [value]="type">{{ type }}</option>
            }
          </select>
        </div>
        <div class="col-12 col-md-3 text-md-end small text-muted">
          Showing {{ filteredProperties.length }} of {{ properties.length }} properties
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="saas-card overflow-hidden">
      @if (loading) {
        <div class="p-5 text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted small">Loading properties...</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Property Name</th>
                <th>Type</th>
                <th>City</th>
                <th>Manager</th>
                <th>Occupancy</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (prop of filteredProperties; track prop.propertyId) {
                <tr>
                  <td class="fw-semibold text-primary">{{ prop.propertyCode }}</td>
                  <td>
                    <div class="fw-semibold">{{ prop.propertyName }}</div>
                    <div class="small text-muted">{{ prop.address }}</div>
                  </td>
                  <td>{{ prop.propertyType }}</td>
                  <td>{{ prop.city }}</td>
                  <td>{{ prop.managerName }}</td>
                  <td>
                    <span class="badge bg-light text-dark border">
                      {{ prop.occupiedUnits ?? 0 }} / {{ prop.totalUnits ?? 0 }} units
                    </span>
                  </td>
                  <td>
                    <span class="badge rounded-pill" [ngClass]="prop.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'">
                      {{ prop.active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Details" (click)="viewingProperty = prop">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openFormModal(prop)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" [title]="prop.active ? 'Deactivate' : 'Activate'" (click)="toggleActive(prop)">
                      <i class="bi" [ngClass]="prop.active ? 'bi-pause-circle' : 'bi-play-circle'"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="confirmDelete(prop)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="8" class="text-center text-muted py-4">No properties match your criteria.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Add / Edit Modal -->
    @if (showFormModal) {
      <div class="modal-backdrop-custom" (click)="closeFormModal()">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Property' : 'Add New Property' }}</h5>
            <button type="button" class="btn-close" (click)="closeFormModal()"></button>
          </div>
          <form [formGroup]="propertyForm" (ngSubmit)="saveProperty()">
            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Property Code *</label>
                <input type="text" class="form-control" formControlName="propertyCode" placeholder="PROP-107">
                @if (isInvalid('propertyCode')) {
                  <div class="text-danger small mt-1">Property code is required (max 30 chars).</div>
                }
              </div>
              <div class="col-md-8">
                <label class="form-label small fw-semibold">Property Name *</label>
                <input type="text" class="form-control" formControlName="propertyName" placeholder="e.g. Harborview Residences">
                @if (isInvalid('propertyName')) {
                  <div class="text-danger small mt-1">Property name is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Property Type *</label>
                <select class="form-select" formControlName="propertyType">
                  <option value="">Select type...</option>
                  @for (type of propertyTypes; track type) {
                    <option [value]="type">{{ type }}</option>
                  }
                </select>
                @if (isInvalid('propertyType')) {
                  <div class="text-danger small mt-1">Property type is required.</div>
                }
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">City *</label>
                <input type="text" class="form-control" formControlName="city" placeholder="e.g. Seattle">
                @if (isInvalid('city')) {
                  <div class="text-danger small mt-1">City is required.</div>
                }
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Address *</label>
                <input type="text" class="form-control" formControlName="address" placeholder="Street address">
                @if (isInvalid('address')) {
                  <div class="text-danger small mt-1">Address is required.</div>
                }
              </div>
              <div class="col-md-8">
                <label class="form-label small fw-semibold">Manager Name *</label>
                <input type="text" class="form-control" formControlName="managerName" placeholder="Assigned property manager">
                @if (isInvalid('managerName')) {
                  <div class="text-danger small mt-1">Manager name is required.</div>
                }
              </div>
              <div class="col-md-4 d-flex align-items-end">
                <div class="form-check form-switch mb-2">
                  <input class="form-check-input" type="checkbox" id="propActive" formControlName="active">
                  <label class="form-check-label fw-medium" for="propActive">Active Property</label>
                </div>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light border" (click)="closeFormModal()">Cancel</button>
              <button type="submit" class="btn btn-navy" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Property' : 'Create Property') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Details Modal -->
    @if (viewingProperty) {
      <div class="modal-backdrop-custom" (click)="viewingProperty = null">
        <div class="modal-panel p-4" (click)="$event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ viewingProperty.propertyName }}</h5>
            <button type="button" class="btn-close" (click)="viewingProperty = null"></button>
          </div>
          <div class="row g-3 small">
            <div class="col-6"><span class="text-muted d-block">Code</span><strong>{{ viewingProperty.propertyCode }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Type</span><strong>{{ viewingProperty.propertyType }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">City</span><strong>{{ viewingProperty.city }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Manager</span><strong>{{ viewingProperty.managerName }}</strong></div>
            <div class="col-12"><span class="text-muted d-block">Address</span><strong>{{ viewingProperty.address }}</strong></div>
            <div class="col-6"><span class="text-muted d-block">Units</span><strong>{{ viewingProperty.occupiedUnits ?? 0 }} occupied / {{ viewingProperty.totalUnits ?? 0 }} total</strong></div>
            <div class="col-6"><span class="text-muted d-block">Status</span><strong>{{ viewingProperty.active ? 'Active' : 'Inactive' }}</strong></div>
          </div>
          <div class="text-end mt-4">
            <button class="btn btn-navy" (click)="viewingProperty = null">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="!!deletingProperty"
      title="Delete Property"
      [message]="'Are you sure you want to delete ' + (deletingProperty?.propertyName || '') + '? This is only permitted if no rental units exist.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deletingProperty = null" />
  `
})
export class PropertiesComponent implements OnInit {
  readonly propertyTypes = ['Residential Apartment', 'Commercial Building', 'Villa', 'Office Space'];
  properties: Property[] = [];
  loading = true;
  saving = false;
  searchTerm = '';
  typeFilter = '';

  showFormModal = false;
  editingId: number | null = null;
  viewingProperty: Property | null = null;
  deletingProperty: Property | null = null;

  propertyForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private propertyService: PropertyService,
    private toastService: ToastService
  ) {
    this.propertyForm = this.fb.group({
      propertyCode: ['', [Validators.required, Validators.maxLength(30)]],
      propertyName: ['', [Validators.required, Validators.maxLength(150)]],
      propertyType: ['', Validators.required],
      address: ['', [Validators.required, Validators.maxLength(255)]],
      city: ['', [Validators.required, Validators.maxLength(100)]],
      managerName: ['', [Validators.required, Validators.maxLength(120)]],
      active: [true, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProperties();
  }

  get filteredProperties(): Property[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.properties.filter(p => {
      const matchesType = !this.typeFilter || p.propertyType === this.typeFilter;
      const matchesSearch = !term ||
        p.propertyCode.toLowerCase().includes(term) ||
        p.propertyName.toLowerCase().includes(term) ||
        p.city.toLowerCase().includes(term) ||
        p.managerName.toLowerCase().includes(term);
      return matchesType && matchesSearch;
    });
  }

  loadProperties(): void {
    this.loading = true;
    this.propertyService.getAll().subscribe({
      next: (data) => {
        this.properties = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  openFormModal(prop?: Property): void {
    if (prop) {
      this.editingId = prop.propertyId ?? null;
      this.propertyForm.reset({
        propertyCode: prop.propertyCode,
        propertyName: prop.propertyName,
        propertyType: prop.propertyType,
        address: prop.address,
        city: prop.city,
        managerName: prop.managerName,
        active: prop.active
      });
    } else {
      this.editingId = null;
      this.propertyForm.reset({
        propertyCode: '',
        propertyName: '',
        propertyType: '',
        address: '',
        city: '',
        managerName: '',
        active: true
      });
    }
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.propertyForm.get(controlName);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  saveProperty(): void {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload: Property = this.propertyForm.value;
    const request$ = this.editingId
      ? this.propertyService.update(this.editingId, payload)
      : this.propertyService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showFormModal = false;
        this.toastService.showSuccess(this.editingId ? 'Property updated successfully.' : 'Property created successfully.');
        this.loadProperties();
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }

  toggleActive(prop: Property): void {
    if (!prop.propertyId) return;
    const updated: Property = { ...prop, active: !prop.active };
    this.propertyService.update(prop.propertyId, updated).subscribe({
      next: () => {
        this.toastService.showSuccess(`Property ${updated.active ? 'activated' : 'deactivated'}.`);
        this.loadProperties();
      },
      error: (err) => this.toastService.showError(extractApiErrorMessage(err))
    });
  }

  confirmDelete(prop: Property): void {
    this.deletingProperty = prop;
  }

  executeDelete(): void {
    if (!this.deletingProperty?.propertyId) return;
    this.propertyService.delete(this.deletingProperty.propertyId).subscribe({
      next: () => {
        this.toastService.showSuccess('Property deleted successfully.');
        this.deletingProperty = null;
        this.loadProperties();
      },
      error: (err) => {
        this.deletingProperty = null;
        this.toastService.showError(extractApiErrorMessage(err));
      }
    });
  }
}
