import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RentalUnit } from '../models/rental-unit.model';

@Injectable({ providedIn: 'root' })
export class UnitService {
  private readonly baseUrl = `${environment.apiBaseUrl}/units`;

  constructor(private http: HttpClient) {}

  getAll(propertyId?: number): Observable<RentalUnit[]> {
    const url = propertyId ? `${this.baseUrl}?propertyId=${propertyId}` : this.baseUrl;
    return this.http.get<RentalUnit[]>(url);
  }

  getById(id: number): Observable<RentalUnit> {
    return this.http.get<RentalUnit>(`${this.baseUrl}/${id}`);
  }

  create(unit: RentalUnit): Observable<RentalUnit> {
    return this.http.post<RentalUnit>(this.baseUrl, unit);
  }

  update(id: number, unit: RentalUnit): Observable<RentalUnit> {
    return this.http.put<RentalUnit>(`${this.baseUrl}/${id}`, unit);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
