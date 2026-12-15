import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Flame, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { AlertEvent } from '../types/simulation';

interface AlertHistoryViewProps {
  events: AlertEvent[];
  onClearHistory: () => void;
  onTriggerTestLog: () => void;
}

type FilterOption = 'ALL' | 'Critical Fire' | 'Pre-Warning' | 'False Alarm Filtered' | 'System Test';

export const AlertHistoryView: React.FC<AlertHistoryViewProps> = ({
  events,
  onClearHistory,
  onTriggerTestLog,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<FilterOption>('ALL');

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesFilter = severityFilter === 'ALL' || ev.severity === severityFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ev.environmentName.toLowerCase().includes(q) ||
        ev.zoneName.toLowerCase().includes(q) ||
        ev.sensorId.toLowerCase().includes(q) ||
        ev.note.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [events, severityFilter, searchQuery]);

  const handleDownloadCsv = () => {
    const header = ['Timestamp', 'Environment', 'Zone', 'Sensor', 'Severity', 'Smoke (ppm)', 'Temp (C)', 'Response (s)', 'Status', 'Note'];
    const rows = filteredEvents.map((e) => [
      e.timestamp,
      e.environmentName,
      e.zoneName,
      e.sensorId,
      e.severity,
      String(e.smokePpm),
      e.temperatureC.toFixed(1),
      e.responseTimeSec.toFixed(1),
      e.status,
      `"${e.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'firesafe-alert-history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Alert History &amp; Incident Log</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Chronological audit log of sensor triggers, pre-warnings, and operator acknowledgements.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredEvents.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={onClearHistory}
              disabled={events.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Log
            </button>
          </div>
        </div>

        {/* Search + Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search zone, sensor ID, or note..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(['ALL', 'Critical Fire', 'Pre-Warning', 'False Alarm Filtered', 'System Test'] as FilterOption[]).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSeverityFilter(option)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    severityFilter === option
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option === 'ALL' ? 'All Events' : option}
                </button>
              )
            )}
          </div>
        </div>

        {/* Table / Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-lg bg-slate-50">
            <ShieldCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-900">No alert events recorded yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Trigger a smoke or thermal hazard in the Simulation tab, or record a diagnostic self-test entry below.
            </p>
            <button
              type="button"
              onClick={onTriggerTestLog}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Log System Diagnostic Test
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Location &amp; Node</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3 text-right">Smoke</th>
                  <th className="py-2.5 px-3 text-right">Temp</th>
                  <th className="py-2.5 px-3 text-right">Latency</th>
                  <th className="py-2.5 px-3">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {ev.timestamp}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-900 text-xs">{ev.zoneName}</div>
                      <div className="text-[11px] text-slate-500">
                        {ev.environmentName} · <span className="font-mono">{ev.sensorId}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {ev.severity === 'Critical Fire' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                          <Flame className="w-3.5 h-3.5 shrink-0" />
                          Critical Fire
                        </span>
                      )}
                      {ev.severity === 'Pre-Warning' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Pre-Warning
                        </span>
                      )}
                      {(ev.severity === 'False Alarm Filtered' || ev.severity === 'System Test') && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          {ev.severity}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                      {ev.smokePpm} ppm
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                      {ev.temperatureC.toFixed(1)} °C
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {ev.responseTimeSec.toFixed(1)} s
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-700">
                      <span className="font-medium text-slate-900">{ev.status}</span>
                      <span className="text-slate-500"> — {ev.note}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
