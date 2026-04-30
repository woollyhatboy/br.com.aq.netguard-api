import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { Alert } from '../models';
import { MOCK_ALERTS } from '../../mock/mock-data';

@Injectable({ providedIn: 'root' })
export class AlertService {
  list(): Observable<Alert[]> {
    return of([...MOCK_ALERTS].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))).pipe(delay(200));
  }
  byRegion(regionId: string): Observable<Alert[]> {
    return of(MOCK_ALERTS.filter(a => a.regionId === regionId)).pipe(delay(150));
  }
}
