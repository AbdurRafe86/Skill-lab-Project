import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open) {
      <div class="modal-backdrop-custom" (click)="cancelled.emit()">
        <div class="modal-panel modal-panel-sm p-4" (click)="$event.stopPropagation()">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                 [ngClass]="danger ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning'"
                 style="width: 44px; height: 44px;">
              <i class="bi bi-exclamation-triangle fs-5"></i>
            </div>
            <div>
              <h5 class="mb-0 fw-semibold">{{ title }}</h5>
              <small class="text-muted">Please confirm this action</small>
            </div>
          </div>
          <p class="text-secondary mb-4">{{ message }}</p>
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light border" (click)="cancelled.emit()">Cancel</button>
            <button
              type="button"
              class="btn"
              [ngClass]="danger ? 'btn-danger' : 'btn-navy'"
              (click)="confirmed.emit()">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Confirm';
  @Input() danger = true;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
