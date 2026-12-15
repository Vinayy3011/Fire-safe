import React from 'react';
import { BellRing, CheckCircle2, Flame, MapPin, PhoneCall, ShieldCheck, VolumeX } from 'lucide-react';
import { SystemStatus } from '../types/simulation';

interface MobilePreviewProps {
  status: SystemStatus;
  environmentName: string;
  zoneName: string;
  sensorId: string;
  smokePpm: number;
  temperatureC: number;
  responseTimeSec: number | null;
  alertAcknowledged: boolean;
  emergencyDispatched: boolean;
  onAcknowledge: () => void;
  onDispatchEmergency: () => void;
  onSilenceBuzzer: () => void;
}

export const MobilePreview: React.FC<MobilePreviewProps> = ({
  status,
  environmentName,
  zoneName,
  sensorId,
  smokePpm,
  temperatureC,
  responseTimeSec,
  alertAcknowledged,
  emergencyDispatched,
  onAcknowledge,
  onDispatchEmergency,
  onSilenceBuzzer,
}) => {
  const isFire = status === 'FIRE_ALERT';
  const isPre = status === 'PRE_WARNING';
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Instant Mobile Notification
          </h3>
          <p className="text-xs text-slate-500">
            Live push alert preview on owner&apos;s smartphone
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {responseTimeSec !== null ? `${responseTimeSec.toFixed(1)}s latency` : 'Standby'}
        </span>
      </div>

      {/* Compact Smartphone Shell */}
      <div className="mx-auto max-w-[300px] rounded-[24px] border-4 border-slate-900 bg-slate-900 p-2">
        <div className="rounded-[18px] bg-slate-50 overflow-hidden">
          {/* Status Bar */}
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900 text-white text-[11px] font-mono tabular-nums">
            <span>{nowStr.slice(0, 5)}</span>
            <span>FireSafe App</span>
            <span>4G · 94%</span>
          </div>

          {/* App Notification Screen */}
          <div className="p-4">
            {status === 'SAFE' ? (
              <div className="text-center py-5">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-900">All Zones Protected</p>
                <p className="text-xs text-slate-600 mt-1">
                  {environmentName} · {zoneName}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                  <div className="bg-white border border-slate-200 rounded-lg py-2">
                    <div className="text-slate-500 text-[10px]">Smoke</div>
                    <div className="font-semibold text-slate-900">{Math.round(smokePpm)} ppm</div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg py-2">
                    <div className="text-slate-500 text-[10px]">Temp</div>
                    <div className="font-semibold text-slate-900">{temperatureC.toFixed(1)} °C</div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div
                  className={`rounded-xl p-3.5 text-center ${
                    isFire
                      ? 'bg-red-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2">
                    {isFire ? <Flame className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
                  </div>
                  <p className="text-sm font-bold">
                    {isFire ? 'Fire Alert!' : 'Pre-Warning Alert'}
                  </p>
                  <p className={`text-xs mt-0.5 ${isFire ? 'text-red-50' : 'text-slate-900'}`}>
                    {isFire
                      ? 'Smoke & temperature threshold crossed.'
                      : 'Elevated smoke/heat detected in room.'}
                  </p>
                </div>

                <div className="mt-3 bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {zoneName}
                    </span>
                    <span className="font-mono text-slate-500">{sensorId}</span>
                  </div>
                  <div className="flex items-center justify-between font-mono tabular-nums text-slate-900 pt-1 border-t border-slate-100">
                    <span>{Math.round(smokePpm)} ppm</span>
                    <span>{temperatureC.toFixed(1)} °C</span>
                  </div>
                </div>

                {/* Mobile Interactive Actions */}
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={onDispatchEmergency}
                    disabled={emergencyDispatched}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      emergencyDispatched
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {emergencyDispatched ? 'Fire Brigade (101) Alerted' : 'Call Fire Brigade (101)'}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onAcknowledge}
                      disabled={alertAcknowledged}
                      className={`py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 border transition-colors ${
                        alertAcknowledged
                          ? 'bg-slate-100 text-slate-500 border-slate-200'
                          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {alertAcknowledged ? 'Seen' : 'Acknowledge'}
                    </button>

                    <button
                      type="button"
                      onClick={onSilenceBuzzer}
                      className="py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-colors"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                      Silence
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
