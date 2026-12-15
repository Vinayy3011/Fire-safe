import React from 'react';
import { Flame, ShieldCheck, AlertTriangle, Radio } from 'lucide-react';
import { EnvironmentConfig, SystemStatus } from '../types/simulation';

interface FloorPlanStageProps {
  environment: EnvironmentConfig;
  activeZoneId: string;
  onSelectZone: (zoneId: string) => void;
  smokePpm: number;
  temperatureC: number;
  smokeThreshold: number;
  tempThreshold: number;
  status: SystemStatus;
  onIgniteZone: (zoneId: string) => void;
}

export const FloorPlanStage: React.FC<FloorPlanStageProps> = ({
  environment,
  activeZoneId,
  onSelectZone,
  smokePpm,
  temperatureC,
  smokeThreshold,
  tempThreshold,
  status,
  onIgniteZone,
}) => {
  const activeZone =
    environment.zones.find((z) => z.id === activeZoneId) || environment.zones[0];
  const hazardCx = activeZone.x + activeZone.w / 2;
  const hazardCy = activeZone.y + activeZone.h / 2;

  const smokeRatio = Math.min(1, Math.max(0, smokePpm / 450));
  const tempRatio = Math.min(1, Math.max(0, (temperatureC - 22) / 90));
  const intensity = Math.max(smokeRatio, tempRatio);

  const isAlert = status === 'FIRE_ALERT';
  const isPreWarning = status === 'PRE_WARNING';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Interactive Floor Plan &amp; Sensor Mesh
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any room to test a localized heat or smoke source. Sensor nodes monitor{' '}
            {environment.areaSqFt.toLocaleString()} sq ft.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          {status === 'SAFE' && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Nominal Monitoring
            </span>
          )}
          {status === 'PRE_WARNING' && (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Elevated Readings
            </span>
          )}
          {status === 'FIRE_ALERT' && (
            <span className="inline-flex items-center gap-1.5 text-red-700 font-semibold">
              <Flame className="w-4 h-4 shrink-0" />
              Alarm Activated · Evacuate
            </span>
          )}
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        <svg
          viewBox="0 0 680 360"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Interactive architectural floor plan for ${environment.name}`}
        >
          <defs>
            <pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="0.75"
              />
            </pattern>
            <radialGradient id="smoke-plume" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isAlert ? '#dc2626' : '#64748b'}
                stopOpacity={0.12 + intensity * 0.42}
              />
              <stop
                offset="55%"
                stopColor={isAlert ? '#f97316' : '#94a3b8'}
                stopOpacity={0.05 + intensity * 0.22}
              />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </radialGradient>
            <marker
              id="evac-arrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
          </defs>

          <rect width="680" height="360" fill="url(#blueprint-grid)" />

          {/* Building Outer Wall */}
          <rect
            x="24"
            y="24"
            width="632"
            height="312"
            fill="#ffffff"
            stroke="#334155"
            strokeWidth="2.5"
            rx="2"
          />

          {/* Interactive Rooms / Zones */}
          {environment.zones.map((zone) => {
            const isSelected = zone.id === activeZoneId;
            const zoneTriggered = isSelected && (isAlert || isPreWarning);

            return (
              <g
                key={zone.id}
                onClick={() => onSelectZone(zone.id)}
                className="cursor-pointer group"
              >
                <rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.w}
                  height={zone.h}
                  fill={
                    zoneTriggered
                      ? isAlert
                        ? '#fef2f2'
                        : '#fffbeb'
                      : isSelected
                      ? '#f8fafc'
                      : '#ffffff'
                  }
                  stroke={isSelected ? '#0f172a' : '#cbd5e1'}
                  strokeWidth={isSelected ? '1.75' : '1.25'}
                />
                <text
                  x={zone.x + 12}
                  y={zone.y + 22}
                  fill="#0f172a"
                  fontSize="12"
                  fontWeight="600"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {zone.label}
                </text>
                <text
                  x={zone.x + 12}
                  y={zone.y + 37}
                  fill="#64748b"
                  fontSize="10"
                >
                  {isSelected ? `Active focus · ${zone.hazardLabel}` : `Click to monitor`}
                </text>
              </g>
            );
          })}

          {/* Animated Smoke & Thermal Dispersion Plume in Active Zone */}
          {intensity > 0.08 && (
            <g pointerEvents="none">
              <circle
                cx={hazardCx}
                cy={hazardCy}
                r={36 + intensity * 125}
                fill="url(#smoke-plume)"
              />
              {isAlert && (
                <circle
                  cx={hazardCx}
                  cy={hazardCy}
                  r={14 + intensity * 16}
                  fill="#ef4444"
                  fillOpacity="0.22"
                  stroke="#dc2626"
                  strokeWidth="1.5"
                />
              )}
            </g>
          )}

          {/* Evacuation Flow Path when Alert or Pre-Warning */}
          {(isAlert || isPreWarning) && (
            <g pointerEvents="none">
              <path
                d={`M ${hazardCx} ${hazardCy} Q ${(hazardCx + environment.exitPoint.x) / 2} ${
                  hazardCy > 180 ? hazardCy - 45 : hazardCy + 45
                } ${environment.exitPoint.x - 16} ${environment.exitPoint.y}`}
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                markerEnd="url(#evac-arrow)"
              />
              <rect
                x={(hazardCx + environment.exitPoint.x) / 2 - 58}
                y={
                  (hazardCy > 180 ? hazardCy - 22 : hazardCy + 22) - 10
                }
                width="116"
                height="20"
                rx="4"
                fill="#ecfdf5"
                stroke="#10b981"
                strokeWidth="1"
              />
              <text
                x={(hazardCx + environment.exitPoint.x) / 2}
                y={
                  (hazardCy > 180 ? hazardCy - 22 : hazardCy + 22) + 3
                }
                textAnchor="middle"
                fill="#065f46"
                fontSize="10"
                fontWeight="600"
              >
                Evacuation Route
              </text>
            </g>
          )}

          {/* Fire Exit Marker */}
          <g transform={`translate(${environment.exitPoint.x - 8}, ${environment.exitPoint.y - 22})`}>
            <rect
              x="0"
              y="0"
              width="20"
              height="44"
              rx="2"
              fill="#059669"
              stroke="#064e3b"
              strokeWidth="1"
            />
            <text
              x="10"
              y="26"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="8"
              fontWeight="700"
              transform={`rotate(-90 10 26)`}
            >
              EXIT
            </text>
          </g>

          {/* Ceiling FireSafe Sensor Nodes */}
          {environment.sensors.map((sensor) => {
            const isZoneActive = sensor.zoneId === activeZoneId;
            const localSmoke = isZoneActive
              ? smokePpm
              : Math.round(10 + smokePpm * 0.14);
            const localTemp = isZoneActive
              ? temperatureC
              : Number((27.5 + (temperatureC - 28) * 0.12).toFixed(1));
            const triggered =
              localSmoke >= smokeThreshold || localTemp >= tempThreshold;
            const warning =
              !triggered &&
              (localSmoke >= smokeThreshold * 0.65 ||
                localTemp >= tempThreshold * 0.8);

            const ringColor = triggered
              ? '#dc2626'
              : warning
              ? '#d97706'
              : '#0284c7';

            return (
              <g
                key={sensor.id}
                onClick={() => onSelectZone(sensor.zoneId)}
                className="cursor-pointer"
              >
                {triggered && (
                  <>
                    <circle
                      cx={sensor.x}
                      cy={sensor.y}
                      r="34"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1.5"
                      strokeOpacity="0.45"
                    />
                    <circle
                      cx={sensor.x}
                      cy={sensor.y}
                      r="52"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      strokeOpacity="0.35"
                    />
                  </>
                )}

                {/* Sensor Hardware Body */}
                <circle
                  cx={sensor.x}
                  cy={sensor.y}
                  r="14"
                  fill="#ffffff"
                  stroke={ringColor}
                  strokeWidth="2.5"
                />
                <circle cx={sensor.x} cy={sensor.y} r="5" fill={ringColor} />

                {/* Sensor Telemetry Label */}
                <g transform={`translate(${sensor.x}, ${sensor.y + 26})`}>
                  <rect
                    x="-54"
                    y="-10"
                    width="108"
                    height="28"
                    rx="4"
                    fill="#ffffff"
                    stroke={triggered ? '#fca5a5' : '#e2e8f0'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="1"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="9.5"
                    fontWeight="600"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    {sensor.id}
                  </text>
                  <text
                    x="0"
                    y="13"
                    textAnchor="middle"
                    fill={triggered ? '#b91c1c' : '#475569'}
                    fontSize="9"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    {Math.round(localSmoke)} ppm · {localTemp.toFixed(1)}°C
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Quick Zone Action Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Radio className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Focused Zone: <strong className="text-slate-900">{activeZone.label}</strong> ({activeZone.hazardLabel})
          </span>
        </div>

        <button
          type="button"
          onClick={() => onIgniteZone(activeZone.id)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          <Flame className="w-3.5 h-3.5 shrink-0" />
          Simulate Ignition in {activeZone.label}
        </button>
      </div>
    </div>
  );
};
