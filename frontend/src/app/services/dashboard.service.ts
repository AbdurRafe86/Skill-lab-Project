import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  DashboardMaintenanceSummary,
  DashboardOccupancy,
  DashboardSummary
} from '../models/dashboard.model';
import { Lease } from '../models/lease.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly baseUrl = `${environment.apiBaseUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/summary`);
  }

  getOccupancy(): Observable<DashboardOccupancy> {
    return this.http.get<DashboardOccupancy>(`${this.baseUrl}/occupancy`);
  }

  getExpiringLeases(days = 45): Observable<Lease[]> {
    return this.http.get<Lease[]>(`${this.baseUrl}/expiring-leases?days=${days}`);
  }

  getMaintenanceSummary(): Observable<DashboardMaintenanceSummary> {
    return this.http.get<DashboardMaintenanceSummary>(`${this.baseUrl}/maintenance-summary`);
  }
}
