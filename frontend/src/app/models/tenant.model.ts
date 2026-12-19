export interface Tenant {
  tenantId?: number;
  tenantCode: string;
  fullName: string;
  phone: string;
  email: string;
  currentAddress: string;
  active: boolean;
}
