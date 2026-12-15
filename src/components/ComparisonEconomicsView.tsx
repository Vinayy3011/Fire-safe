import React, { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, ShieldCheck, Clock, IndianRupee } from 'lucide-react';
import { VENTURE_FINANCIALS } from '../data/environments';

export const ComparisonEconomicsView: React.FC = () => {
  // Interactive Response Time Benchmark Simulation (0 to 180 seconds)
  const [raceRunning, setRaceRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Interactive Financial Assumptions Simulator
  const [sellingPrice, setSellingPrice] = useState(VENTURE_FINANCIALS.sellingPriceInr);
  const [mfgCost, setMfgCost] = useState(VENTURE_FINANCIALS.manufacturingCostInr);
  const [firstMonthUnits, setFirstMonthUnits] = useState(VENTURE_FINANCIALS.initialMonthlyUnits);
  const [monthlyGrowth, setMonthlyGrowth] = useState(VENTURE_FINANCIALS.monthlyGrowthPercent);

  useEffect(() => {
    if (!raceRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= 180) {
          setRaceRunning(false);
          return 180;
        }
        return prev + 3;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [raceRunning]);

  const profitPerUnit = sellingPrice - mfgCost;
  const marginPct = sellingPrice > 0 ? Math.round((profitPerUnit / sellingPrice) * 100) : 0;

  const projections = useMemo(() => {
    const months = [];
    let units = firstMonthUnits;
    let cumulativeProfit = 0;

    for (let m = 1; m <= 6; m++) {
      const roundedUnits = Math.round(units);
      const revenue = roundedUnits * sellingPrice;
      const directCost = roundedUnits * mfgCost;
      const fixedOps = 1500; // Basic digital hosting & distribution overhead
      const expenses = directCost + fixedOps;
      const netProfit = revenue - expenses;
      cumulativeProfit += netProfit;

      months.push({
        month: `Month ${m}`,
        units: roundedUnits,
        revenue,
        expenses,
        netProfit,
      });

      units = units * (1 + monthlyGrowth / 100);
    }

    return { months, cumulativeProfit };
  }, [firstMonthUnits, monthlyGrowth, sellingPrice, mfgCost]);

  const traditionalSteps = [
    { at: 0, label: 'Ignition begins (smoke starts)' },
    { at: 45, label: 'Visible smoke noticed manually' },
    { at: 95, label: 'Verbal alert / phone calls made' },
    { at: 150, label: 'Delayed evacuation & high damage' },
  ];

  const firesafeSteps = [
    { at: 0, label: 'Ignition begins (smoke starts)' },
    { at: 1, label: 'Optical + Thermal threshold crossed (0.8s)' },
    { at: 2, label: 'Piezo alarm + instant mobile push sent' },
    { at: 12, label: 'Early evacuation & containment' },
  ];

  return (
    <div className="space-y-6">
      {/* Response Time Comparison Simulation */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Detection Speed Simulation: FireSafe vs. Traditional Methods
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Compare manual/conventional detection lag against FireSafe&apos;s automated sensor + mobile notification pipeline.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (elapsedSec >= 180) setElapsedSec(0);
                setRaceRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              {raceRunning ? 'Pause Comparison' : elapsedSec > 0 && elapsedSec < 180 ? 'Resume' : 'Run 3-Minute Simulation'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRaceRunning(false);
                setElapsedSec(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Simulated Clock */}
        <div className="mb-5 flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <Clock className="w-4 h-4 text-slate-500" />
            Simulated Incident Timeline
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-slate-900">
            T + {elapsedSec}s <span className="text-xs font-normal text-slate-500">/ 180s</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* FireSafe Track */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                FireSafe Automatic System
              </span>
              <span className="text-xs font-mono tabular-nums text-emerald-700 font-semibold">
                {elapsedSec >= 2 ? 'Alerted in 0.8s' : 'Monitoring'}
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-emerald-600 transition-all duration-100"
                style={{ width: `${Math.min(100, (elapsedSec / 12) * 100)}%` }}
              />
            </div>
            <ul className="space-y-2 text-xs">
              {firesafeSteps.map((step) => {
                const reached = elapsedSec >= step.at;
                return (
                  <li
                    key={step.label}
                    className={`flex items-center justify-between py-1 border-b border-slate-100 last:border-0 ${
                      reached ? 'text-slate-900 font-medium' : 'text-slate-400'
                    }`}
                  >
                    <span>{step.label}</span>
                    <span className="font-mono tabular-nums">{step.at}s</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Traditional Track */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-900">
                Conventional Manual Discovery
              </span>
              <span className="text-xs font-mono tabular-nums text-red-700 font-semibold">
                {elapsedSec >= 150 ? 'High Risk Spread' : elapsedSec >= 45 ? 'Delayed Discovery' : 'Unnoticed'}
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-red-600 transition-all duration-100"
                style={{ width: `${Math.min(100, (elapsedSec / 150) * 100)}%` }}
              />
            </div>
            <ul className="space-y-2 text-xs">
              {traditionalSteps.map((step) => {
                const reached = elapsedSec >= step.at;
                return (
                  <li
                    key={step.label}
                    className={`flex items-center justify-between py-1 border-b border-slate-100 last:border-0 ${
                      reached ? 'text-slate-900 font-medium' : 'text-slate-400'
                    }`}
                  >
                    <span>{step.label}</span>
                    <span className="font-mono tabular-nums">{step.at}s</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Unit Economics & Financial Projections Simulator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Unit Economics &amp; 6-Month Financial Simulator
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Interactive model calibrated to VSV Company&apos;s e-commerce &amp; hardware pricing assumptions (INR).
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSellingPrice(VENTURE_FINANCIALS.sellingPriceInr);
              setMfgCost(VENTURE_FINANCIALS.manufacturingCostInr);
              setFirstMonthUnits(VENTURE_FINANCIALS.initialMonthlyUnits);
              setMonthlyGrowth(VENTURE_FINANCIALS.monthlyGrowthPercent);
            }}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Reset to Baseline (₹250/unit)
          </button>
        </div>

        {/* Unit Economics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Selling Price / Unit</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              ₹{sellingPrice}
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Manufacturing Cost</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              ₹{mfgCost}
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Profit per Device</div>
            <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${profitPerUnit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              ₹{profitPerUnit}
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Gross Margin</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {marginPct}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Controls */}
          <div className="lg:col-span-5 space-y-4 border border-slate-200 rounded-xl p-5 bg-slate-50">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <label htmlFor="price-slider">Selling Price per Device</label>
                <span className="font-mono tabular-nums">₹{sellingPrice}</span>
              </div>
              <input
                id="price-slider"
                type="range"
                min={200}
                max={500}
                step={10}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                className="w-full accent-red-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <label htmlFor="cost-slider">Manufacturing Cost per Unit</label>
                <span className="font-mono tabular-nums">₹{mfgCost}</span>
              </div>
              <input
                id="cost-slider"
                type="range"
                min={120}
                max={300}
                step={5}
                value={mfgCost}
                onChange={(e) => setMfgCost(Number(e.target.value))}
                className="w-full accent-slate-800"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <label htmlFor="units-slider">First-Month Volume</label>
                <span className="font-mono tabular-nums">{firstMonthUnits} units</span>
              </div>
              <input
                id="units-slider"
                type="range"
                min={20}
                max={200}
                step={5}
                value={firstMonthUnits}
                onChange={(e) => setFirstMonthUnits(Number(e.target.value))}
                className="w-full accent-slate-800"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <label htmlFor="growth-slider">Monthly Sales Growth</label>
                <span className="font-mono tabular-nums">{monthlyGrowth}%</span>
              </div>
              <input
                id="growth-slider"
                type="range"
                min={0}
                max={25}
                step={1}
                value={monthlyGrowth}
                onChange={(e) => setMonthlyGrowth(Number(e.target.value))}
                className="w-full accent-slate-800"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 inline-flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5" />
                6-Month Net Profit
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-emerald-700">
                ₹{projections.cumulativeProfit.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* 6-Month P&L Table */}
          <div className="lg:col-span-7 overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4 text-right">Units Sold</th>
                  <th className="py-3 px-4 text-right">Revenue (₹)</th>
                  <th className="py-3 px-4 text-right">Expenses (₹)</th>
                  <th className="py-3 px-4 text-right">Net Profit (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projections.months.map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-medium text-slate-900">{row.month}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.units}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      ₹{row.revenue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      ₹{row.expenses.toLocaleString('en-IN')}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold ${
                        row.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      ₹{row.netProfit.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
