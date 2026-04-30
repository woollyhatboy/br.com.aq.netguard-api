import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { Equipment } from '../models';
import { MOCK_EQUIPMENTS } from '../../mock/mock-data';

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  list(): Observable<Equipment[]> {
    return of(MOCK_EQUIPMENTS).pipe(delay(200));
  }
  byRegion(regionId: string): Observable<Equipment[]> {
    return of(MOCK_EQUIPMENTS.filter(e => e.regionId === regionId)).pipe(delay(150));
  }
}
