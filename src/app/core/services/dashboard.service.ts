import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { MOCK_ALERTS, MOCK_REGIONS } from '../../mock/mock-data';
import { Region } from '../models';

export interface DashboardKpis {
  total: number;
  stable: number;
  warning: number;
  critical: number;
  activeAlerts: number;
  averageScore: number;
}

export interface DashboardSnapshot {
  kpis: DashboardKpis;
  topRisk: Region[];
  scoreByRegion: { label: string; value: number; level: Region['status'] }[];
  trend: number[];
  statusDistribution: { label: string; value: number; color: string }[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  snapshot(): Observable<DashboardSnapshot> {
    const total = MOCK_REGIONS.length;
    const stable = MOCK_REGIONS.filter(r => r.status === 'Stable').length;
    const warning = MOCK_REGIONS.filter(r => r.status === 'Warning').length;
    const critical = MOCK_REGIONS.filter(r => r.status === 'Critical').length;
    const avg = Math.round(MOCK_REGIONS.reduce((s, r) => s + r.score, 0) / total);

    const topRisk = [...MOCK_REGIONS].sort((a, b) => a.score - b.score).slice(0, 5);
    const scoreByRegion = MOCK_REGIONS.map(r => ({ label: r.name, value: r.score, level: r.status }));

    const trend = Array.from({ length: 12 }, (_, i) => {
      const sum = MOCK_REGIONS.reduce((acc, r) => acc + (r.trend[i] ?? r.score), 0);
      return Math.round(sum / total);
    });

    const statusDistribution = [
      { label: 'Stable',   value: stable,   color: 'var(--success)' },
      { label: 'Warning',  value: warning,  color: 'var(--warning)' },
      { label: 'Critical', value: critical, color: 'var(--danger)' },
    ];

    return of({
      kpis: { total, stable, warning, critical, activeAlerts: MOCK_ALERTS.length, averageScore: avg },
      topRisk,
      scoreByRegion,
      trend,
      statusDistribution,
    }).pipe(delay(280));
  }
}
