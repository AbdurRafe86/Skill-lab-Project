import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      @for (toast of toastService.toasts$ | async; track toast.id) {
        <div
          class="toast-item shadow-lg"
          [class.toast-success]="toast.type === 'success'"
          [class.toast-error]="toast.type === 'error'"
          [class.toast-info]="toast.type === 'info'"
          role="alert">
          <div class="d-flex align-items-start gap-2">
            <i
              class="bi mt-1"
              [class.bi-check-circle-fill]="toast.type === 'success'"
              [class.bi-exclamation-triangle-fill]="toast.type === 'error'"
              [class.bi-info-circle-fill]="toast.type === 'info'"></i>
            <div class="flex-grow-1 small fw-medium">{{ toast.text }}</div>
            <button
              type="button"
              class="btn-close btn-close-white btn-sm ms-2"
              aria-label="Close"
              (click)="toastService.dismiss(toast.id)"></button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 1.25rem;
      right: 1.25rem;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      max-width: 390px;
      width: calc(100% - 2.5rem);
    }
    .toast-item {
      border-radius: 10px;
      padding: 0.85rem 1rem;
      color: #ffffff;
    }
    .toast-success { background-color: #059669; }
    .toast-error { background-color: #dc2626; }
    .toast-info { background-color: #0f2942; }
  `]
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}
}
