import React from 'react';
import { useDMS } from '../../context/DMSContext';
import { BarChart3, TrendingUp, DollarSign, Wrench, Paintbrush, Users, PieChart } from 'lucide-react';

export const ReportsCenter: React.FC = () => {
  const { invoices, jobCards, payments, users, expenses } = useDMS();

  const totalRevenue = invoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const totalLabour = invoices.reduce((sum, i) => sum + i.labourTotal, 0);
  const totalParts = invoices.reduce((sum, i) => sum + i.partsTotal, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netOperatingProfit = totalRevenue - totalExpenses;

  const mechCount = jobCards.filter((j) => j.department === 'mechanical' || j.department === 'both').length;
  const bodyCount = jobCards.filter((j) => j.department === 'bodyshop' || j.department === 'both').length;
  const technicians = users.filter((u) => u.role.startsWith('technician_'));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
              Financial Intelligence & Operations Analytics
            </span>
            <span className="text-xs text-gray-500 font-semibold">AutoCraft Gujranwala</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Executive KPI Reports & Department Performance
          </h1>
          <p className="text-xs text-gray-500">
            Real-time revenue distributions, gross margins, technician turnaround and expense reconciliation.
          </p>
        </div>
      </div>

      {/* Primary Financial Metric Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Gross Billed Turnover</div>
          <div className="text-xl font-black text-gray-900 mt-1 font-mono">
            PKR {totalRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-400">Total invoices generated</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Pure Labour Earnings</div>
          <div className="text-xl font-black text-blue-700 mt-1 font-mono">
            PKR {totalLabour.toLocaleString()}
          </div>
          <div className="text-[11px] text-blue-600 font-semibold">
            {Math.round((totalLabour / Math.max(1, totalRevenue)) * 100)}% of turnover
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Spare Parts Revenue</div>
          <div className="text-xl font-black text-amber-700 mt-1 font-mono">
            PKR {totalParts.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-400">Fluids & components</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Estimated Net Operating Margin</div>
          <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
            PKR {netOperatingProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold">After workshop expenses</div>
        </div>
      </div>

      {/* Visual Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Workload Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-red-600" />
            <span>Department Volume Distribution</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-bold text-gray-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  Mechanical Bays (Engine, Suspension, AC)
                </span>
                <span>{mechCount} Vehicles ({Math.round((mechCount / Math.max(1, jobCards.length)) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${(mechCount / Math.max(1, jobCards.length)) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-gray-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Paintbrush className="w-4 h-4 text-purple-600" />
                  Body Shop (Denting, Baked Paint, Detailing)
                </span>
                <span>{bodyCount} Vehicles ({Math.round((bodyCount / Math.max(1, jobCards.length)) * 100)}%)</span>
              </div>
              <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full"
                  style={{ width: `${(bodyCount / Math.max(1, jobCards.length)) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Technician Work Execution Leaderboard */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Technician Bay Assignments & Roster</span>
          </h3>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {technicians.map((t) => {
              const assignedCount = jobCards.reduce(
                (sum, j) => sum + j.services.filter((s) => s.assignedTechnicianId === t.id).length,
                0
              );

              return (
                <div key={t.id} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-900">{t.name}</div>
                    <div className="text-[11px] text-gray-500">{t.designation}</div>
                  </div>
                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                      {assignedCount} Tasks Completed
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
