import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mb-4">
      <h4 class="fw-bold mb-1">System Settings</h4>
      <p class="text-muted mb-0 small">Environment configuration and backend API connectivity status</p>
    </div>

    <div class="row g-3">
      <div class="col-md-6">
        <div class="saas-card p-4">
          <h6 class="fw-semibold mb-3">Backend API Connection</h6>
          <div class="d-flex justify-content-between py-2 border-bottom small">
            <span class="text-muted">API Base URL</span>
            <code>{{ apiBaseUrl }}</code>
          </div>
          <div class="d-flex justify-content-between align-items-center py-2 border-bottom small">
            <span class="text-muted">Connection Status</span>
            @if (checking) {
              <span class="badge bg-secondary-subtle text-secondary">Checking...</span>
            } @else if (connected) {
              <span class="badge bg-success-subtle text-success">Connected (HTTP 200)</span>
            } @else {
              <span class="badge bg-danger-subtle text-danger">Disconnected</span>
            }
          </div>
          <div class="mt-3">
            <button class="btn btn-sm btn-navy" (click)="checkConnection()">Test Backend Connection</button>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="saas-card p-4">
          <h6 class="fw-semibold mb-3">Platform Information</h6>
          <div class="d-flex justify-content-between py-2 border-bottom small">
            <span class="text-muted">Application</span>
            <strong>Property Rental & Lease Administration System</strong>
          </div>
          <div class="d-flex justify-content-between py-2 border-bottom small">
            <span class="text-muted">Frontend Stack</span>
            <span>Angular + TypeScript + Bootstrap 5 + Chart.js</span>
          </div>
          <div class="d-flex justify-content-between py-2 small">
            <span class="text-muted">Backend & Database</span>
            <span>Spring Boot 3 + Spring Data JPA + MySQL 8</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  apiBaseUrl = environment.apiBaseUrl;
  checking = false;
  connected = false;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.checkConnection();
  }

  checkConnection(): void {
    this.checking = true;
    this.dashboardService.getSummary().subscribe({
      next: () => {
        this.checking = false;
        this.connected = true;
      },
      error: () => {
        this.checking = false;
        this.connected = false;
      }
    });
  }
}
