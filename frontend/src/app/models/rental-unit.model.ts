export type UnitStatus = 'VACANT' | 'OCCUPIED' | 'UNDER_MAINTENANCE';

export interface RentalUnit {
  unitId?: number;
  propertyId: number;
  propertyCode?: string;
  propertyName?: string;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  monthlyRent: number;
  unitStatus: UnitStatus;
}
