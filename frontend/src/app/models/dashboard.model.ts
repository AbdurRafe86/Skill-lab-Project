import { Lease } from './lease.model';
import { MaintenanceRequest } from './maintenance-request.model';

export interface LabelCount {
  label: string;
  count: number;
}

export interface DashboardSummary {
  totalProperties: number;
  totalRentalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  underMaintenanceUnits: number;
  activeLeases: number;
  expiringLeases: number;
  totalRegisteredTenants: number;
  pendingMaintenanceRequests: number;
  recentLeases: Lease[];
}

export interface DashboardOccupancy {
  occupiedUnits: number;
  vacantUnits: number;
  underMaintenanceUnits: number;
  propertiesByType: LabelCount[];
  leaseStatusDistribution: LabelCount[];
}

export interface DashboardMaintenanceSummary {
  byStatus: LabelCount[];
  byPriority: LabelCount[];
  recentRequests: MaintenanceRequest[];
}
