import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Lease } from '../models/lease.model';

@Injectable({ providedIn: 'root' })
export class LeaseService {
  private readonly baseUrl = `${environment.apiBaseUrl}/leases`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Lease[]> {
    return this.http.get<Lease[]>(this.baseUrl);
  }

  getById(id: number): Observable<Lease> {
    return this.http.get<Lease>(`${this.baseUrl}/${id}`);
  }

  create(lease: Lease): Observable<Lease> {
    return this.http.post<Lease>(this.baseUrl, lease);
  }

  update(id: number, lease: Lease): Observable<Lease> {
    return this.http.put<Lease>(`${this.baseUrl}/${id}`, lease);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
