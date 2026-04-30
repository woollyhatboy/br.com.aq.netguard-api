import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { Region, TelemetryEvent } from '../models';
import { MOCK_REGIONS, MOCK_TELEMETRY } from '../../mock/mock-data';

@Injectable({ providedIn: 'root' })
export class RegionService {
  list(): Observable<Region[]> {
    return of(MOCK_REGIONS).pipe(delay(220));
  }
  get(id: string): Observable<Region | undefined> {
    return of(MOCK_REGIONS.find(r => r.id === id)).pipe(delay(180));
  }
  telemetry(regionId: string): Observable<TelemetryEvent[]> {
    return of(MOCK_TELEMETRY.filter(t => t.regionId === regionId)).pipe(delay(160));
  }
}
