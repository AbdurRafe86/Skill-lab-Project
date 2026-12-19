export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type MaintenanceStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';

export interface MaintenanceRequest {
  requestId?: number;
  unitId: number;
  unitNumber?: string;
  propertyId?: number;
  propertyName?: string;
  tenantId: number;
  tenantName?: string;
  requestDate: string;
  issueCategory: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  resolutionNotes?: string | null;
}
