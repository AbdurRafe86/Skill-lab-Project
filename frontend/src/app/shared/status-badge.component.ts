import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge rounded-pill px-2.5 py-1 fw-semibold" [ngClass]="badgeClass">
      {{ displayLabel }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() value = '';

  get displayLabel(): string {
    return (this.value || '').replace(/_/g, ' ');
  }

  get badgeClass(): string {
    switch (this.value) {
      case 'ACTIVE':
      case 'OCCUPIED':
      case 'RESOLVED':
      case 'LOW':
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'VACANT':
      case 'ASSIGNED':
      case 'UPCOMING':
        return 'bg-primary-subtle text-primary border border-primary-subtle';
      case 'UNDER_MAINTENANCE':
      case 'IN_PROGRESS':
      case 'MEDIUM':
      case 'HIGH':
        return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
      case 'OPEN':
      case 'URGENT':
      case 'TERMINATED':
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      case 'EXPIRED':
      default:
        return 'bg-secondary-subtle text-secondary border border-secondary-subtle';
    }
  }
}
