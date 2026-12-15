import React from 'react';
import { TelemetryPoint } from '../types/simulation';

interface TelemetryChartProps {
  data: TelemetryPoint[];
  smokeThreshold: number;
  tempThreshold: number;
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  data,
  smokeThreshold,
  tempThreshold,
}) => {
  const width = 640;
  const height = 210;
  const padLeft = 46;
  const padRight = 46;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxSmoke = 450;
  const maxTemp = 120;

  const getX = (idx: number) => {
    if (data.length <= 1) return padLeft;
    return padLeft + (idx / (data.length - 1)) * innerW;
  };

  const getSmokeY = (ppm: number) => {
    const clamped = Math.min(maxSmoke, Math.max(0, ppm));
    return padTop + innerH - (clamped / maxSmoke) * innerH;
  };

  const getTempY = (temp: number) => {
    const clamped = Math.min(maxTemp, Math.max(0, temp));
    return padTop + innerH - (clamped / maxTemp) * innerH;
  };

  const smokePath = data
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getSmokeY(pt.smokePpm).toFixed(1)}`)
    .join(' ');

  const tempPath = data
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getTempY(pt.temperatureC).toFixed(1)}`)
    .join(' ');

  const smokeThresholdY = getSmokeY(smokeThreshold);
  const tempThresholdY = getTempY(tempThreshold);

  const smokeTicks = [0, 150, 300, 450];
  const tempTicks = [0, 40, 80, 120];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Live Sensor Readings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time optical smoke density (ppm) and thermal thermistor (°C) stream
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-red-600 inline-block" />
            Smoke (ppm)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-sky-600 inline-block" />
            Temperature (°C)
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[460px] block"
          role="img"
          aria-label="Live smoke and temperature telemetry chart"
        >
          {/* Horizontal grid lines */}
          {smokeTicks.map((tick) => {
            const y = getSmokeY(tick);
            return (
              <g key={`grid-${tick}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Right Axis Temp Ticks */}
          {tempTicks.map((tick) => {
            const y = getTempY(tick);
            return (
              <text
                key={`temp-tick-${tick}`}
                x={width - padRight + 8}
                y={y + 3}
                textAnchor="start"
                fill="#0284c7"
                fontSize="10"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {tick}°
              </text>
            );
          })}

          {/* Axes */}
          <line
            x1={padLeft}
            y1={padTop}
            x2={padLeft}
            y2={height - padBottom}
            stroke="#cbd5e1"
            strokeWidth="1"
          />
          <line
            x1={padLeft}
            y1={height - padBottom}
            x2={width - padRight}
            y2={height - padBottom}
            stroke="#cbd5e1"
            strokeWidth="1"
          />

          {/* Threshold Lines */}
          <line
            x1={padLeft}
            y1={smokeThresholdY}
            x2={width - padRight}
            y2={smokeThresholdY}
            stroke="#dc2626"
            strokeWidth="1"
            strokeDasharray="4 4"
            strokeOpacity="0.65"
          />
          <text
            x={padLeft + 6}
            y={smokeThresholdY - 5}
            fill="#dc2626"
            fontSize="9.5"
            fontWeight="600"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            Smoke Limit: {smokeThreshold} ppm
          </text>

          <line
            x1={padLeft}
            y1={tempThresholdY}
            x2={width - padRight}
            y2={tempThresholdY}
            stroke="#0284c7"
            strokeWidth="1"
            strokeDasharray="4 4"
            strokeOpacity="0.65"
          />
          <text
            x={width - padRight - 6}
            y={tempThresholdY - 5}
            textAnchor="end"
            fill="#0284c7"
            fontSize="9.5"
            fontWeight="600"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            Temp Limit: {tempThreshold}°C
          </text>

          {/* Data Curves */}
          {data.length > 1 && (
            <>
              <path
                d={smokePath}
                fill="none"
                stroke="#dc2626"
                strokeWidth="2.25"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={tempPath}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.25"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Latest Data Markers */}
          {data.length > 0 && (
            <>
              <circle
                cx={getX(data.length - 1)}
                cy={getSmokeY(data[data.length - 1].smokePpm)}
                r="4"
                fill="#dc2626"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={getX(data.length - 1)}
                cy={getTempY(data[data.length - 1].temperatureC)}
                r="4"
                fill="#0284c7"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </>
          )}

          {/* X-axis timestamps */}
          {data.map((pt, i) => {
            if (i % 5 !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={`x-${i}`}
                x={getX(i)}
                y={height - 10}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9.5"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {pt.timeLabel}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
