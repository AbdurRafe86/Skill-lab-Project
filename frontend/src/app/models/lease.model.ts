export type LeaseStatus = 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'UPCOMING';

export interface Lease {
  leaseId?: number;
  leaseNumber: string;
  unitId: number;
  unitNumber?: string;
  propertyId?: number;
  propertyName?: string;
  tenantId: number;
  tenantCode?: string;
  tenantName?: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  leaseStatus: LeaseStatus;
}
