import {
  Alert, Equipment, Region, RiskScore, SupportTicket, TelemetryEvent, User,
} from '../core/models';

const trend = (base: number, vol = 6): number[] =>
  Array.from({ length: 12 }, (_, i) => {
    const noise = (Math.sin(i * 1.3) + Math.cos(i * 0.7)) * vol;
    return Math.max(0, Math.min(100, Math.round(base + noise)));
  });

export const MOCK_REGIONS: Region[] = [
  { id: 'r-001', name: 'Centro Sul',      city: 'São Paulo',      status: 'Stable',   score: 92, latencyMs: 12, packetLossPct: 0.1, disconnects: 1,  ticketsOpen: 2,  customers: 14820, trend: trend(92, 3) },
  { id: 'r-002', name: 'Zona Norte',      city: 'São Paulo',      status: 'Warning',  score: 68, latencyMs: 38, packetLossPct: 1.4, disconnects: 7,  ticketsOpen: 18, customers: 9320,  trend: trend(72, 8) },
  { id: 'r-003', name: 'Vila Madalena',   city: 'São Paulo',      status: 'Stable',   score: 88, latencyMs: 15, packetLossPct: 0.2, disconnects: 2,  ticketsOpen: 4,  customers: 6210,  trend: trend(88, 4) },
  { id: 'r-004', name: 'Tatuapé',         city: 'São Paulo',      status: 'Critical', score: 41, latencyMs: 86, packetLossPct: 4.7, disconnects: 23, ticketsOpen: 47, customers: 7820,  trend: trend(48, 12) },
  { id: 'r-005', name: 'Boa Viagem',      city: 'Recife',         status: 'Warning',  score: 64, latencyMs: 44, packetLossPct: 2.1, disconnects: 11, ticketsOpen: 22, customers: 5120,  trend: trend(66, 9) },
  { id: 'r-006', name: 'Pina',            city: 'Recife',         status: 'Stable',   score: 90, latencyMs: 13, packetLossPct: 0.1, disconnects: 0,  ticketsOpen: 1,  customers: 3210,  trend: trend(90, 3) },
  { id: 'r-007', name: 'Asa Sul',         city: 'Brasília',       status: 'Stable',   score: 85, latencyMs: 18, packetLossPct: 0.3, disconnects: 3,  ticketsOpen: 6,  customers: 8740,  trend: trend(85, 5) },
  { id: 'r-008', name: 'Asa Norte',       city: 'Brasília',       status: 'Critical', score: 38, latencyMs: 102,packetLossPct: 5.8, disconnects: 31, ticketsOpen: 52, customers: 9410,  trend: trend(42, 14) },
  { id: 'r-009', name: 'Copacabana',      city: 'Rio de Janeiro', status: 'Warning',  score: 71, latencyMs: 32, packetLossPct: 1.1, disconnects: 6,  ticketsOpen: 14, customers: 11200, trend: trend(73, 7) },
  { id: 'r-010', name: 'Barra da Tijuca', city: 'Rio de Janeiro', status: 'Stable',   score: 94, latencyMs: 10, packetLossPct: 0.0, disconnects: 0,  ticketsOpen: 1,  customers: 13540, trend: trend(94, 2) },
  { id: 'r-011', name: 'Savassi',         city: 'Belo Horizonte', status: 'Stable',   score: 87, latencyMs: 16, packetLossPct: 0.4, disconnects: 2,  ticketsOpen: 5,  customers: 6940,  trend: trend(87, 4) },
  { id: 'r-012', name: 'Pampulha',        city: 'Belo Horizonte', status: 'Warning',  score: 66, latencyMs: 41, packetLossPct: 1.8, disconnects: 9,  ticketsOpen: 19, customers: 4830,  trend: trend(68, 8) },
];

export const MOCK_EQUIPMENTS: Equipment[] = [
  { id: 'e-001', regionId: 'r-001', name: 'OLT-CSL-01',  type: 'OLT',          status: 'Online',   lastEventAt: '2026-04-29T08:12:00Z', riskScore: 8 },
  { id: 'e-002', regionId: 'r-001', name: 'SW-CSL-04',   type: 'Switch',       status: 'Online',   lastEventAt: '2026-04-29T07:55:00Z', riskScore: 5 },
  { id: 'e-003', regionId: 'r-002', name: 'OLT-ZN-02',   type: 'OLT',          status: 'Degraded', lastEventAt: '2026-04-29T09:01:00Z', riskScore: 47 },
  { id: 'e-004', regionId: 'r-002', name: 'SPLIT-ZN-12', type: 'PON Splitter', status: 'Online',   lastEventAt: '2026-04-29T06:21:00Z', riskScore: 22 },
  { id: 'e-005', regionId: 'r-004', name: 'OLT-TAT-03',  type: 'OLT',          status: 'Offline',  lastEventAt: '2026-04-29T09:48:00Z', riskScore: 89 },
  { id: 'e-006', regionId: 'r-004', name: 'RT-TAT-01',   type: 'Router',       status: 'Degraded', lastEventAt: '2026-04-29T09:30:00Z', riskScore: 71 },
  { id: 'e-007', regionId: 'r-008', name: 'OLT-AN-05',   type: 'OLT',          status: 'Offline',  lastEventAt: '2026-04-29T09:55:00Z', riskScore: 92 },
  { id: 'e-008', regionId: 'r-008', name: 'SW-AN-09',    type: 'Switch',       status: 'Degraded', lastEventAt: '2026-04-29T09:20:00Z', riskScore: 64 },
  { id: 'e-009', regionId: 'r-009', name: 'OLT-COP-01',  type: 'OLT',          status: 'Online',   lastEventAt: '2026-04-29T08:40:00Z', riskScore: 28 },
  { id: 'e-010', regionId: 'r-010', name: 'OLT-BAR-02',  type: 'OLT',          status: 'Online',   lastEventAt: '2026-04-29T08:05:00Z', riskScore: 4 },
  { id: 'e-011', regionId: 'r-005', name: 'OLT-BV-01',   type: 'OLT',          status: 'Degraded', lastEventAt: '2026-04-29T08:48:00Z', riskScore: 38 },
  { id: 'e-012', regionId: 'r-012', name: 'SW-PAM-02',   type: 'Switch',       status: 'Degraded', lastEventAt: '2026-04-29T07:50:00Z', riskScore: 41 },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const MOCK_TELEMETRY: TelemetryEvent[] = MOCK_REGIONS.flatMap(r =>
  Array.from({ length: 24 }, (_, i) => ({
    id: `t-${r.id}-${i}`,
    regionId: r.id,
    timestamp: hoursAgo(24 - i),
    latencyMs: Math.max(8, Math.round(r.latencyMs + (Math.sin(i / 2) * 6))),
    packetLossPct: Math.max(0, +(r.packetLossPct + Math.cos(i / 3) * 0.4).toFixed(2)),
    disconnects: Math.max(0, Math.round(r.disconnects / 24 + Math.abs(Math.sin(i)) * 2)),
  })),
);

export const MOCK_TICKETS: SupportTicket[] = MOCK_REGIONS.map((r, i) => ({
  id: `tk-${i}`,
  regionId: r.id,
  openedAt: hoursAgo(2 + i),
  quantity: r.ticketsOpen,
}));

export const MOCK_RISK_SCORES: RiskScore[] = MOCK_REGIONS.map(r => ({
  id: `rs-${r.id}`,
  regionId: r.id,
  score: r.score,
  level: r.status,
  calculatedAt: hoursAgo(0.2),
}));

export const MOCK_ALERTS: Alert[] = [
  { id: 'a-001', regionId: 'r-008', level: 'Critical', message: 'Packet loss above 5% sustained for 18 minutes',               recommendation: 'Dispatch field team to inspect OLT-AN-05.', createdAt: hoursAgo(0.4) },
  { id: 'a-002', regionId: 'r-004', level: 'Critical', message: 'OLT-TAT-03 offline — 7,820 customers potentially affected',    recommendation: 'Activate contingency plan and notify N1 support.', createdAt: hoursAgo(0.7) },
  { id: 'a-003', regionId: 'r-002', level: 'Warning',  message: 'Latency increased 180% over the last 2 hours',                recommendation: 'Check for congestion on the metropolitan ring.',  createdAt: hoursAgo(1.5) },
  { id: 'a-004', regionId: 'r-005', level: 'Warning',  message: 'Ticket surge (+62%) consistent with a PON failure',           recommendation: 'Inspect splitter SPLIT-BV-04 and downstream fiber.', createdAt: hoursAgo(2.3) },
  { id: 'a-005', regionId: 'r-009', level: 'Warning',  message: 'Risk score declining in a consistent downward trend',         recommendation: 'Monitor for the next 4h before escalating.',      createdAt: hoursAgo(3.1) },
  { id: 'a-006', regionId: 'r-012', level: 'Warning',  message: 'SW-PAM-02 in degraded state',                                 recommendation: 'Restart gigabit interface 0/1 during off-peak hours.', createdAt: hoursAgo(4.0) },
  { id: 'a-007', regionId: 'r-008', level: 'Critical', message: 'Disconnect spike: 31 events in the last 60 minutes',          recommendation: 'Review POP-AN uplink immediately.',               createdAt: hoursAgo(0.2) },
];

export const MOCK_USERS: User[] = [
  { id: 'u-001', fullName: 'Daniel Kramer',  email: 'daniel.kramer@netguard.io', userName: 'daniel.k',  role: 'Admin',    isActive: true,  avatarColor: '#5b8cff' },
  { id: 'u-002', fullName: 'Marina Souza',   email: 'marina.s@netguard.io',      userName: 'marina.s',  role: 'Manager',  isActive: true,  avatarColor: '#10b981' },
  { id: 'u-003', fullName: 'Rafael Lima',    email: 'rafael.l@netguard.io',      userName: 'rafael.l',  role: 'Operator', isActive: true,  avatarColor: '#f59e0b' },
  { id: 'u-004', fullName: 'Camila Andrade', email: 'camila.a@netguard.io',      userName: 'camila.a',  role: 'Operator', isActive: false, avatarColor: '#ef4444' },
];
