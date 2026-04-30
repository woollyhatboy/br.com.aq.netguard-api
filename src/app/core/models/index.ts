export type RegionStatus = 'Stable' | 'Warning' | 'Critical';
export type AlertLevel = 'Warning' | 'Critical';
export type EquipmentStatus = 'Online' | 'Degraded' | 'Offline';
export type EquipmentType = 'OLT' | 'Switch' | 'Router' | 'CPE' | 'PON Splitter';
export type UserRole = 'Admin' | 'Manager' | 'Operator';

export interface Region {
  id: string;
  name: string;
  city: string;
  status: RegionStatus;
  score: number;          // 0–100, higher = healthier
  latencyMs: number;
  packetLossPct: number;
  disconnects: number;
  ticketsOpen: number;
  customers: number;
  trend: number[];        // last 12 points of score
}

export interface Equipment {
  id: string;
  regionId: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  lastEventAt: string;
  riskScore: number;
}

export interface TelemetryEvent {
  id: string;
  regionId: string;
  timestamp: string;
  latencyMs: number;
  packetLossPct: number;
  disconnects: number;
}

export interface SupportTicket {
  id: string;
  regionId: string;
  openedAt: string;
  quantity: number;
}

export interface RiskScore {
  id: string;
  regionId: string;
  score: number;
  level: RegionStatus;
  calculatedAt: string;
}

export interface Alert {
  id: string;
  regionId: string;
  message: string;
  level: AlertLevel;
  createdAt: string;
  recommendation: string;
  acknowledged?: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  userName: string;
  role: UserRole;
  isActive: boolean;
  avatarColor?: string;
}
