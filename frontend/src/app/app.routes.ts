import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { PropertiesComponent } from './pages/properties/properties.component';
import { UnitsComponent } from './pages/units/units.component';
import { TenantsComponent } from './pages/tenants/tenants.component';
import { LeasesComponent } from './pages/leases/leases.component';
import { MaintenanceComponent } from './pages/maintenance/maintenance.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { SettingsComponent } from './pages/settings/settings.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, data: { title: 'Dashboard' } },
  { path: 'properties', component: PropertiesComponent, data: { title: 'Properties' } },
  { path: 'units', component: UnitsComponent, data: { title: 'Rental Units' } },
  { path: 'tenants', component: TenantsComponent, data: { title: 'Tenants' } },
  { path: 'leases', component: LeasesComponent, data: { title: 'Lease Management' } },
  { path: 'maintenance', component: MaintenanceComponent, data: { title: 'Maintenance Requests' } },
  { path: 'reports', component: ReportsComponent, data: { title: 'Reports' } },
  { path: 'settings', component: SettingsComponent, data: { title: 'Settings' } },
  { path: '**', redirectTo: 'dashboard' }
];
