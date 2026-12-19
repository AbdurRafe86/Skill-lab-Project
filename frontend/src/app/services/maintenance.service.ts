import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MaintenanceRequest } from '../models/maintenance-request.model';

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private readonly baseUrl = `${environment.apiBaseUrl}/maintenance-requests`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<MaintenanceRequest[]> {
    return this.http.get<MaintenanceRequest[]>(this.baseUrl);
  }

  getById(id: number): Observable<MaintenanceRequest> {
    return this.http.get<MaintenanceRequest>(`${this.baseUrl}/${id}`);
  }

  create(request: MaintenanceRequest): Observable<MaintenanceRequest> {
    return this.http.post<MaintenanceRequest>(this.baseUrl, request);
  }

  update(id: number, request: MaintenanceRequest): Observable<MaintenanceRequest> {
    return this.http.put<MaintenanceRequest>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
