import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ToastContainerComponent } from './shared/toast-container.component';
import { DashboardService } from './services/dashboard.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  pageTitle = 'Dashboard';
  sidebarOpen = false;
  alertCount = 0;

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2' },
    { label: 'Properties', route: '/properties', icon: 'bi-buildings' },
    { label: 'Rental Units', route: '/units', icon: 'bi-door-open' },
    { label: 'Tenants', route: '/tenants', icon: 'bi-people' },
    { label: 'Lease Management', route: '/leases', icon: 'bi-file-earmark-text' },
    { label: 'Maintenance Requests', route: '/maintenance', icon: 'bi-tools' },
    { label: 'Reports', route: '/reports', icon: 'bi-bar-chart-line' },
    { label: 'Settings', route: '/settings', icon: 'bi-gear' }
  ];

  constructor(
    private router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      const route = this.router.routerState.root.firstChild;
      this.pageTitle = route?.snapshot.data['title'] ?? 'Dashboard';
      this.sidebarOpen = false;
    });
    this.refreshAlerts();
  }

  refreshAlerts(): void {
    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        this.alertCount = (summary.expiringLeases || 0) + (summary.pendingMaintenanceRequests || 0);
      },
      error: () => {
        this.alertCount = 0;
      }
    });
  }
}
