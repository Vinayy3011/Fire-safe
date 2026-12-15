export type EnvironmentId = 'home' | 'school' | 'shop' | 'office' | 'hospital';

export type ScenarioId = 'normal' | 'smoldering' | 'flash_fire' | 'steam_false_alarm';

export type SystemStatus = 'SAFE' | 'PRE_WARNING' | 'FIRE_ALERT';

export type NavTab = 'simulation' | 'history' | 'economics' | 'venture';

export interface FloorZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hazardLabel: string;
}

export interface SensorNode {
  id: string;
  zoneId: string;
  label: string;
  x: number;
  y: number;
}

export interface EnvironmentConfig {
  id: EnvironmentId;
  name: string;
  shortLabel: string;
  description: string;
  areaSqFt: number;
  exitPoint: { x: number; y: number; label: string };
  zones: FloorZone[];
  sensors: SensorNode[];
}

export interface TelemetryPoint {
  timeLabel: string;
  smokePpm: number;
  temperatureC: number;
  smokeThreshold: number;
  tempThreshold: number;
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  environmentName: string;
  zoneName: string;
  sensorId: string;
  severity: 'Critical Fire' | 'Pre-Warning' | 'False Alarm Filtered' | 'System Test';
  smokePpm: number;
  temperatureC: number;
  responseTimeSec: number;
  status: 'Active' | 'Acknowledged' | 'Dispatched';
  note: string;
}
