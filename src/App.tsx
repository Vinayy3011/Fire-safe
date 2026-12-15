import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Flame,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Thermometer,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { ENVIRONMENTS, SCENARIO_PRESETS } from './data/environments';
import {
  AlertEvent,
  EnvironmentId,
  NavTab,
  ScenarioId,
  SystemStatus,
  TelemetryPoint,
} from './types/simulation';
import { ALARM_TONE_OPTIONS, alarmAudio, AlarmToneStyle } from './utils/alarmAudio';
import { FloorPlanStage } from './components/FloorPlanStage';
import { TelemetryChart } from './components/TelemetryChart';
import { MobilePreview } from './components/MobilePreview';
import { AlertHistoryView } from './components/AlertHistoryView';
import { ComparisonEconomicsView } from './components/ComparisonEconomicsView';
import { VentureOverviewView } from './components/VentureOverviewView';

const formatTimeLabel = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

const createInitialTelemetry = (smokeThreshold: number, tempThreshold: number): TelemetryPoint[] => {
  const now = Date.now();
  const points: TelemetryPoint[] = [];
  for (let i = 19; i >= 0; i--) {
    const t = new Date(now - i * 1000);
    points.push({
      timeLabel: formatTimeLabel(t).slice(3),
      smokePpm: 11 + Math.round(Math.sin(i * 0.6) * 2),
      temperatureC: Number((27.8 + Math.cos(i * 0.4) * 0.4).toFixed(1)),
      smokeThreshold,
      tempThreshold,
    });
  }
  return points;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('simulation');
  const [envId, setEnvId] = useState<EnvironmentId>('home');
  const [activeZoneId, setActiveZoneId] = useState<string>('kitchen');

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [buzzerSilenced, setBuzzerSilenced] = useState<boolean>(false);
  const [alarmVolume, setAlarmVolume] = useState<number>(85);
  const [alarmTone, setAlarmTone] = useState<AlarmToneStyle>('temporal3');

  const [activeScenario, setActiveScenario] = useState<ScenarioId>('normal');
  const [smokePpm, setSmokePpm] = useState<number>(12);
  const [temperatureC, setTemperatureC] = useState<number>(28.0);
  const [targetSmoke, setTargetSmoke] = useState<number>(12);
  const [targetTemp, setTargetTemp] = useState<number>(28.0);

  const [smokeThreshold, setSmokeThreshold] = useState<number>(150);
  const [tempThreshold, setTempThreshold] = useState<number>(55);

  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(() =>
    createInitialTelemetry(150, 55)
  );
  const [alertEvents, setAlertEvents] = useState<AlertEvent[]>([
    {
      id: 'init-1',
      timestamp: formatTimeLabel(new Date(Date.now() - 180000)),
      environmentName: 'Residential Home',
      zoneName: 'Kitchen',
      sensorId: 'FS-101',
      severity: 'System Test',
      smokePpm: 14,
      temperatureC: 28.2,
      responseTimeSec: 0.7,
      status: 'Acknowledged',
      note: 'Scheduled sensor calibration check passed.',
    },
  ]);

  const [alertAcknowledged, setAlertAcknowledged] = useState<boolean>(false);
  const [emergencyDispatched, setEmergencyDispatched] = useState<boolean>(false);
  const [responseTimeSec, setResponseTimeSec] = useState<number | null>(null);

  const currentEnv = useMemo(
    () => ENVIRONMENTS.find((e) => e.id === envId) || ENVIRONMENTS[0],
    [envId]
  );

  const currentZone = useMemo(
    () => currentEnv.zones.find((z) => z.id === activeZoneId) || currentEnv.zones[0],
    [currentEnv, activeZoneId]
  );

  const activeSensor = useMemo(
    () =>
      currentEnv.sensors.find((s) => s.zoneId === currentZone.id) ||
      currentEnv.sensors[0],
    [currentEnv, currentZone]
  );

  // Determine dual-sensor system status
  const systemStatus: SystemStatus = useMemo(() => {
    const smokeCrossed = smokePpm >= smokeThreshold;
    const tempCrossed = temperatureC >= tempThreshold;
    const smokePre = smokePpm >= smokeThreshold * 0.65;
    const tempPre = temperatureC >= tempThreshold * 0.8;

    if (smokeCrossed || (tempCrossed && smokePpm >= 80) || temperatureC >= tempThreshold + 10) {
      return 'FIRE_ALERT';
    }
    if (smokePre || tempPre) {
      return 'PRE_WARNING';
    }
    return 'SAFE';
  }, [smokePpm, temperatureC, smokeThreshold, tempThreshold]);

  const prevStatusRef = useRef<SystemStatus>('SAFE');
  const prevScenarioRef = useRef<ScenarioId>('normal');

  // Switch environment cleanly
  const handleSelectEnvironment = (nextEnvId: EnvironmentId) => {
    const nextEnv = ENVIRONMENTS.find((e) => e.id === nextEnvId) || ENVIRONMENTS[0];
    setEnvId(nextEnvId);
    setActiveZoneId(nextEnv.zones[0].id);
  };

  // Apply scenario preset
  const applyScenario = useCallback(
    (scenarioId: ScenarioId, zoneIdOverride?: string) => {
      const preset = SCENARIO_PRESETS.find((s) => s.id === scenarioId);
      if (!preset) return;
      if (zoneIdOverride) {
        setActiveZoneId(zoneIdOverride);
      }
      setActiveScenario(scenarioId);
      setTargetSmoke(preset.targetSmoke);
      setTargetTemp(preset.targetTemp);
      setIsRunning(true);

      if (scenarioId === 'normal') {
        setBuzzerSilenced(false);
        setAlertAcknowledged(false);
        setEmergencyDispatched(false);
        setResponseTimeSec(null);
      } else {
        setBuzzerSilenced(false);
        setAlertAcknowledged(false);
      }
    },
    []
  );

  const handleResetSimulation = useCallback(() => {
    alarmAudio.stopSiren();
    setActiveScenario('normal');
    setTargetSmoke(12);
    setTargetTemp(28.0);
    setSmokePpm(12);
    setTemperatureC(28.0);
    setBuzzerSilenced(false);
    setAlertAcknowledged(false);
    setEmergencyDispatched(false);
    setResponseTimeSec(null);
    setIsRunning(true);
  }, []);

  // Simulation physics loop (updates every 650ms)
  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSmokePpm((prev) => {
        const diff = targetSmoke - prev;
        const jitter = (Math.random() - 0.5) * 4;
        const step = Math.abs(diff) < 2 ? diff : diff * 0.28;
        return Math.max(5, Math.min(450, Math.round(prev + step + jitter)));
      });

      setTemperatureC((prev) => {
        const diff = targetTemp - prev;
        const jitter = (Math.random() - 0.5) * 0.6;
        const step = Math.abs(diff) < 0.4 ? diff : diff * 0.25;
        return Number(Math.max(20, Math.min(120, prev + step + jitter)).toFixed(1));
      });
    }, 650);

    return () => window.clearInterval(timer);
  }, [isRunning, targetSmoke, targetTemp]);

  // Append telemetry history when readings tick
  useEffect(() => {
    if (!isRunning) return;
    setTelemetry((prev) => {
      const nextPoint: TelemetryPoint = {
        timeLabel: formatTimeLabel(new Date()).slice(3),
        smokePpm,
        temperatureC,
        smokeThreshold,
        tempThreshold,
      };
      const updated = [...prev, nextPoint];
      return updated.length > 26 ? updated.slice(updated.length - 26) : updated;
    });
  }, [smokePpm, temperatureC, smokeThreshold, tempThreshold, isRunning]);

  // Manage audio siren & event logging on state transitions
  useEffect(() => {
    if (systemStatus === 'FIRE_ALERT' && audioEnabled && !buzzerSilenced) {
      alarmAudio.startSiren();
    } else {
      alarmAudio.stopSiren();
    }

    if (prevStatusRef.current !== systemStatus) {
      if (systemStatus === 'FIRE_ALERT') {
        const latency = Number((0.6 + Math.random() * 0.4).toFixed(1));
        setResponseTimeSec(latency);
        setAlertEvents((prev) => [
          {
            id: `evt-${Date.now()}`,
            timestamp: formatTimeLabel(new Date()),
            environmentName: currentEnv.name,
            zoneName: currentZone.label,
            sensorId: activeSensor.id,
            severity: 'Critical Fire',
            smokePpm,
            temperatureC,
            responseTimeSec: latency,
            status: 'Active',
            note: `Automatic alarm activated & mobile push sent (${currentZone.hazardLabel}).`,
          },
          ...prev,
        ]);
      } else if (systemStatus === 'PRE_WARNING' && prevStatusRef.current === 'SAFE') {
        const latency = Number((0.7 + Math.random() * 0.3).toFixed(1));
        setResponseTimeSec(latency);
        setAlertEvents((prev) => [
          {
            id: `evt-${Date.now()}`,
            timestamp: formatTimeLabel(new Date()),
            environmentName: currentEnv.name,
            zoneName: currentZone.label,
            sensorId: activeSensor.id,
            severity: 'Pre-Warning',
            smokePpm,
            temperatureC,
            responseTimeSec: latency,
            status: 'Active',
            note: 'Elevated smoke/heat detected; pre-warning mobile notice issued.',
          },
          ...prev,
        ]);
      }
      prevStatusRef.current = systemStatus;
    }
  }, [
    systemStatus,
    audioEnabled,
    buzzerSilenced,
    currentEnv.name,
    currentZone.label,
    currentZone.hazardLabel,
    activeSensor.id,
    smokePpm,
    temperatureC,
  ]);

  // Log filtered false alarm test
  useEffect(() => {
    if (
      activeScenario === 'steam_false_alarm' &&
      prevScenarioRef.current !== 'steam_false_alarm'
    ) {
      setAlertEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          timestamp: formatTimeLabel(new Date()),
          environmentName: currentEnv.name,
          zoneName: currentZone.label,
          sensorId: activeSensor.id,
          severity: 'False Alarm Filtered',
          smokePpm: 95,
          temperatureC: 34.0,
          responseTimeSec: 0.9,
          status: 'Acknowledged',
          note: 'Mild steam haze detected without thermal rise; siren suppressed.',
        },
        ...prev,
      ]);
    }
    prevScenarioRef.current = activeScenario;
  }, [activeScenario, currentEnv.name, currentZone.label, activeSensor.id]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => alarmAudio.stopSiren();
  }, []);

  const handleAcknowledge = () => {
    setAlertAcknowledged(true);
    setAlertEvents((prev) =>
      prev.map((ev, idx) =>
        idx === 0 && ev.status === 'Active'
          ? { ...ev, status: 'Acknowledged', note: `${ev.note} Acknowledged via Mobile App.` }
          : ev
      )
    );
  };

  const handleDispatchEmergency = () => {
    setEmergencyDispatched(true);
    setAlertEvents((prev) =>
      prev.map((ev, idx) =>
        idx === 0
          ? { ...ev, status: 'Dispatched', note: `${ev.note} Fire Brigade (101) notified.` }
          : ev
      )
    );
  };

  const handleSilenceBuzzer = () => {
    setBuzzerSilenced(true);
    alarmAudio.stopSiren();
  };

  const handleTriggerTestLog = () => {
    alarmAudio.playTonePulse();
    setAlertEvents((prev) => [
      {
        id: `test-${Date.now()}`,
        timestamp: formatTimeLabel(new Date()),
        environmentName: currentEnv.name,
        zoneName: currentZone.label,
        sensorId: activeSensor.id,
        severity: 'System Test',
        smokePpm,
        temperatureC,
        responseTimeSec: 0.6,
        status: 'Acknowledged',
        note: 'Manual buzzer & mobile notification self-test completed.',
      },
      ...prev,
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('simulation')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            FireSafe
          </button>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('simulation')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'simulation'
                  ? 'border-red-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Simulation
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'history'
                  ? 'border-red-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Alert History ({alertEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('economics')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'economics'
                  ? 'border-red-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Speed &amp; Economics
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('venture')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'venture'
                  ? 'border-red-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Venture Profile
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            {systemStatus === 'FIRE_ALERT' ? (
              <button
                type="button"
                onClick={handleResetSimulation}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset System
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('simulation');
                  applyScenario('flash_fire');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Flame className="w-3.5 h-3.5" />
                Simulate Fire
              </button>
            )}
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="md:hidden flex items-center gap-3 overflow-x-auto pt-2.5 mt-2.5 border-t border-slate-100 text-xs font-medium">
          {(
            [
              ['simulation', 'Live Simulation'],
              ['history', `History (${alertEvents.length})`],
              ['economics', 'Economics'],
              ['venture', 'Venture'],
            ] as [NavTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 ${
                activeTab === id ? 'bg-slate-900 text-white' : 'text-slate-600 bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'simulation' && (
          <div className="space-y-6">
            {/* Workspace Sub-Toolbar: Environment Selector & Playback Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
                {ENVIRONMENTS.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => handleSelectEnvironment(env.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      envId === env.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {env.shortLabel}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isRunning ? 'Pause' : 'Resume'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAudioEnabled((prev) => !prev);
                    setBuzzerSilenced(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    audioEnabled && !buzzerSilenced
                      ? 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {audioEnabled && !buzzerSilenced ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  {audioEnabled && !buzzerSilenced ? 'Siren Audio On' : 'Audio Muted'}
                </button>

                <button
                  type="button"
                  onClick={handleResetSimulation}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* 4-Column KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Smoke Level ({activeSensor.id})</span>
                  <Wind className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {Math.round(smokePpm)} <span className="text-sm font-normal text-slate-500">ppm</span>
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      smokePpm >= smokeThreshold
                        ? 'text-red-700'
                        : smokePpm >= smokeThreshold * 0.65
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {smokePpm >= smokeThreshold
                      ? 'Critical'
                      : smokePpm >= smokeThreshold * 0.65
                      ? 'Elevated'
                      : 'Normal'}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Temperature ({currentZone.label})</span>
                  <Thermometer className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {temperatureC.toFixed(1)} <span className="text-sm font-normal text-slate-500">°C</span>
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      temperatureC >= tempThreshold
                        ? 'text-red-700'
                        : temperatureC >= tempThreshold * 0.8
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {temperatureC >= tempThreshold
                      ? 'Overheat'
                      : temperatureC >= tempThreshold * 0.8
                      ? 'Warm'
                      : 'Safe'}
                  </span>
                </div>
              </div>

              <div
                className={`border rounded-xl p-4 ${
                  systemStatus === 'FIRE_ALERT'
                    ? 'bg-red-50 border-red-200'
                    : systemStatus === 'PRE_WARNING'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>System Status</span>
                  {systemStatus === 'FIRE_ALERT' ? (
                    <Flame className="w-4 h-4 text-red-600" />
                  ) : systemStatus === 'PRE_WARNING' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span
                    className={`text-xl font-bold ${
                      systemStatus === 'FIRE_ALERT'
                        ? 'text-red-800'
                        : systemStatus === 'PRE_WARNING'
                        ? 'text-amber-900'
                        : 'text-emerald-800'
                    }`}
                  >
                    {systemStatus === 'FIRE_ALERT'
                      ? 'Fire Alert Active'
                      : systemStatus === 'PRE_WARNING'
                      ? 'Pre-Warning'
                      : 'Safe & Protected'}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Detection &amp; Alert Speed</span>
                  <Bell className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {responseTimeSec !== null ? `${responseTimeSec.toFixed(1)} s` : '< 1.0 s'}
                  </span>
                  <span className="text-xs text-slate-500">
                    {responseTimeSec !== null ? 'Alert Sent' : 'Auto-Ready'}
                  </span>
                </div>
              </div>
            </div>

            {/* Two-Zone Interactive Sandbox */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left / Primary Stage (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                <FloorPlanStage
                  environment={currentEnv}
                  activeZoneId={currentZone.id}
                  onSelectZone={setActiveZoneId}
                  smokePpm={smokePpm}
                  temperatureC={temperatureC}
                  smokeThreshold={smokeThreshold}
                  tempThreshold={tempThreshold}
                  status={systemStatus}
                  onIgniteZone={(zoneId) => applyScenario('flash_fire', zoneId)}
                />

                <TelemetryChart
                  data={telemetry}
                  smokeThreshold={smokeThreshold}
                  tempThreshold={tempThreshold}
                />
              </div>

              {/* Right Control Deck & Companion Phone (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                {/* Scenario & Sensor Calibration Deck */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Simulation Control Deck
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Run fire scenarios or manually vary sensor inputs
                    </p>
                  </div>

                  {/* Scenario Presets */}
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-700">Scenario Presets</div>
                    <div className="grid grid-cols-2 gap-2">
                      {SCENARIO_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyScenario(preset.id)}
                          className={`text-left p-2.5 rounded-lg border text-xs transition-colors ${
                            activeScenario === preset.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="font-semibold leading-tight">{preset.label}</div>
                          <div
                            className={`text-[11px] mt-1 font-mono tabular-nums ${
                              activeScenario === preset.id ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {preset.targetSmoke} ppm · {preset.targetTemp}°C
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Environment Sliders */}
                  <div className="space-y-4 pt-3 border-t border-slate-100">
                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="smoke-input">Smoke Density</label>
                        <span className="font-mono tabular-nums text-slate-900">
                          {targetSmoke} ppm
                        </span>
                      </div>
                      <input
                        id="smoke-input"
                        type="range"
                        min={5}
                        max={450}
                        step={5}
                        value={targetSmoke}
                        onChange={(e) => {
                          setActiveScenario('normal');
                          setTargetSmoke(Number(e.target.value));
                        }}
                        className="w-full accent-red-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="temp-input">Room Temperature</label>
                        <span className="font-mono tabular-nums text-slate-900">
                          {targetTemp.toFixed(0)} °C
                        </span>
                      </div>
                      <input
                        id="temp-input"
                        type="range"
                        min={20}
                        max={115}
                        step={1}
                        value={targetTemp}
                        onChange={(e) => {
                          setActiveScenario('normal');
                          setTargetTemp(Number(e.target.value));
                        }}
                        className="w-full accent-sky-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-slate-600 mb-1">
                          <label htmlFor="smoke-thresh">Smoke Limit</label>
                          <span className="font-mono tabular-nums">{smokeThreshold}</span>
                        </div>
                        <input
                          id="smoke-thresh"
                          type="range"
                          min={100}
                          max={300}
                          step={10}
                          value={smokeThreshold}
                          onChange={(e) => setSmokeThreshold(Number(e.target.value))}
                          className="w-full accent-slate-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-slate-600 mb-1">
                          <label htmlFor="temp-thresh">Temp Limit</label>
                          <span className="font-mono tabular-nums">{tempThreshold}°C</span>
                        </div>
                        <input
                          id="temp-thresh"
                          type="range"
                          min={45}
                          max={80}
                          step={1}
                          value={tempThreshold}
                          onChange={(e) => setTempThreshold(Number(e.target.value))}
                          className="w-full accent-slate-700"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-3">
                      <div>
                        <label
                          htmlFor="alarm-tone"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Alert Tone Style
                        </label>
                        <select
                          id="alarm-tone"
                          value={alarmTone}
                          onChange={(e) => {
                            const nextTone = e.target.value as AlarmToneStyle;
                            setAlarmTone(nextTone);
                            alarmAudio.setToneStyle(nextTone);
                            alarmAudio.playTonePulse();
                          }}
                          className="w-full px-2.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
                        >
                          {ALARM_TONE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="alarm-volume">Alarm Siren Volume</label>
                          <span className="font-mono tabular-nums text-slate-900">
                            {alarmVolume}%
                          </span>
                        </div>
                        <input
                          id="alarm-volume"
                          type="range"
                          min={10}
                          max={100}
                          step={5}
                          value={alarmVolume}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            setAlarmVolume(next);
                            alarmAudio.setVolume(next / 100);
                          }}
                          className="w-full accent-slate-900"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleTriggerTestLog}
                      className="w-full py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Run Buzzer &amp; Notification Self-Test
                    </button>
                  </div>
                </div>

                {/* Live Smartphone Companion Preview */}
                <MobilePreview
                  status={systemStatus}
                  environmentName={currentEnv.name}
                  zoneName={currentZone.label}
                  sensorId={activeSensor.id}
                  smokePpm={smokePpm}
                  temperatureC={temperatureC}
                  responseTimeSec={responseTimeSec}
                  alertAcknowledged={alertAcknowledged}
                  emergencyDispatched={emergencyDispatched}
                  onAcknowledge={handleAcknowledge}
                  onDispatchEmergency={handleDispatchEmergency}
                  onSilenceBuzzer={handleSilenceBuzzer}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <AlertHistoryView
            events={alertEvents}
            onClearHistory={() => setAlertEvents([])}
            onTriggerTestLog={handleTriggerTestLog}
          />
        )}

        {activeTab === 'economics' && <ComparisonEconomicsView />}

        {activeTab === 'venture' && <VentureOverviewView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            VSV Company · FireSafe Automatic Fire Detection &amp; Alarm System
          </span>
          <span>
            MIT Academy of Engineering, Alandi, Pune · Team: Vinay Kale, Vivek Choursiya, Sarthak Shinde
          </span>
        </div>
      </footer>
    </div>
  );
}
