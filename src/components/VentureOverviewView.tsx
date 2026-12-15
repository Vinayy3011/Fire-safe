import React from 'react';
import { Building2, GraduationCap, ShieldAlert, Users, Wrench } from 'lucide-react';
import { ROADMAP_PHASES, TEAM_MEMBERS, VENTURE_FINANCIALS } from '../data/environments';

export const VentureOverviewView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-red-700">
              VSV Company · MIT Academy of Engineering, Alandi, Pune, Maharashtra
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              FireSafe — Automatic Fire Detection &amp; Alarm System
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              India reports over 7,000 fire incidents annually causing thousands of casualties and property losses.
              FireSafe solves delayed fire detection by combining dual smoke &amp; temperature sensing, instant automatic
              alarm activation, and real-time mobile notifications in an affordable ₹250 unit for homes, small shops,
              schools, offices, and clinics.
            </p>
          </div>

          <div className="border border-slate-200 rounded-lg px-5 py-4 bg-slate-50 text-right">
            <div className="text-xs text-slate-500">Venture Viability Index</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {VENTURE_FINANCIALS.ventureViabilityIndex}%
            </div>
            <div className="text-xs text-slate-500 mt-0.5">70 Interviews · 55 Validated</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6 pt-6 border-t border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              The Problem
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Existing fire safety systems from enterprise vendors are costly and complex for small businesses, homes,
              and schools. Manual discovery wastes critical minutes during ignition.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
              <Wrench className="w-4 h-4 text-slate-700" />
              Our Solution
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              A dual-sensor monitoring unit paired with a live dashboard and mobile push alerts that detect smoke and
              heat spikes early and activate alarms automatically.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-700" />
              Target Market
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Starting in Pune, Pimpri-Chinchwad, and Alandi before scaling across Maharashtra — targeting homeowners,
              small shops, classrooms, and clinics.
            </p>
          </div>
        </div>
      </div>

      {/* Team & Mentorship */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-semibold text-slate-900 inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-600" />
            Venture Team &amp; Mentorship
          </h3>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" />
            Mentor: Dr. Jithina Jose
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.name} className="border border-slate-200 rounded-lg p-4">
              <div className="text-sm font-semibold text-slate-900">{member.name}</div>
              <div className="text-xs font-medium text-red-700 mt-0.5">{member.role}</div>
              <div className="text-xs text-slate-500 mt-2">{member.major}</div>
              <div className="text-xs text-slate-600 mt-1">{member.skills}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 12-Month Implementation Roadmap */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">12-Month Prototype &amp; Launch Roadmap</h3>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Timeline</th>
                <th className="py-2.5 px-4">Milestone Goal</th>
                <th className="py-2.5 px-4">Team Needed</th>
                <th className="py-2.5 px-4">Resources</th>
                <th className="py-2.5 px-4 text-right">Est. Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {ROADMAP_PHASES.map((phase) => (
                <tr key={phase.timeline} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{phase.timeline}</td>
                  <td className="py-3 px-4 text-slate-700">{phase.goal}</td>
                  <td className="py-3 px-4 text-slate-600">{phase.team}</td>
                  <td className="py-3 px-4 text-slate-600">{phase.resources}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                    {phase.funds}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
