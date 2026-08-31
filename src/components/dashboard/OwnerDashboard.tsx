import React from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard } from '../../types';
import {
  TrendingUp,
  DollarSign,
  Car,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wrench,
  Paintbrush,
  Users,
  ArrowUpRight,
  ShieldAlert,
  Printer,
  ChevronRight,
  Calendar,
  FileText,
} from 'lucide-react';

interface OwnerDashboardProps {
  onSelectJob?: (job: JobCard) => void;
  onOpenNewJobModal?: () => void;
  onOpenJobDetail?: (job: JobCard) => void;
  onCreateJob?: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  onSelectJob,
  onOpenNewJobModal,
  onOpenJobDetail,
  onCreateJob,
}) => {
  const handleJobClick = (job: JobCard) => {
    if (onSelectJob) onSelectJob(job);
    else if (onOpenJobDetail) onOpenJobDetail(job);
  };

  const handleCreateJob = () => {
    if (onOpenNewJobModal) onOpenNewJobModal();
    else if (onCreateJob) onCreateJob();
  };
  const {
    jobCards,
    invoices,
    payments,
    approvals,
    users,
    setSelectedView,
    cashClosings,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  // Metrics Calculations
  const activeJobs = jobCards.filter((j) => j.status !== 'vehicle_delivered' && j.status !== 'cancelled');
  const deliveredJobs = jobCards.filter((j) => j.status === 'vehicle_delivered');
  const mechJobs = activeJobs.filter((j) => j.department === 'mechanical' || j.department === 'both');
  const bodyJobs = activeJobs.filter((j) => j.department === 'bodyshop' || j.department === 'both');
  const qcJobs = activeJobs.filter((j) => j.status === 'quality_control');
  const readyForDeliveryJobs = activeJobs.filter((j) => j.status === 'ready_for_delivery');

  // Revenue sums
  const totalRevenue = invoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const labourRevenue = invoices.reduce((sum, i) => sum + i.labourTotal, 0);
  const partsRevenue = invoices.reduce((sum, i) => sum + i.partsTotal, 0);
  const totalPaymentsCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = invoices.reduce((sum, i) => sum + i.balance, 0);

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const urgentJobs = activeJobs.filter((j) => j.priority === 'urgent' || j.priority === 'vip');

  // Technicians productivity
  const technicians = users.filter((u) => u.role.startsWith('technician_'));

  return (
    <div className="space-y-6">
      {/* Top Banner & Executive Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase tracking-wider">
              Executive Overview
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Today: {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            AutoCraft Workshop Command Center
          </h1>
          <p className="text-xs text-gray-500">
            Real-time management dashboard across Mechanical, Body Shop, Cashiering & Security.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedView('status_board')}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Live Status Board
          </button>
          <button
            onClick={onOpenNewJobModal}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
          >
            <Car className="w-4 h-4" />
            <span>Create New Job Card</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Total Billed Revenue</span>
            <span className="p-2 bg-red-50 text-red-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-black text-gray-900 mt-2">
            PKR {totalRevenue.toLocaleString()}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-1">
            <span>Labour: PKR {labourRevenue.toLocaleString()}</span>
            <span>•</span>
            <span>Parts: PKR {partsRevenue.toLocaleString()}</span>
          </div>
        </div>

        {/* Payments Collected */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Total Collected Cash/Bank</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-black text-emerald-700 mt-2">
            PKR {totalPaymentsCollected.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            Outstanding: <span className="font-bold text-red-600">PKR {totalOutstanding.toLocaleString()}</span>
          </div>
        </div>

        {/* Vehicles Inside Workshop */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Active Vehicles in Bays</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Car className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-black text-gray-900 mt-2">{activeJobs.length}</div>
          <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-1">
            <span>Mech: {mechJobs.length}</span>
            <span>•</span>
            <span>Body Shop: {bodyJobs.length}</span>
            <span>•</span>
            <span>Delivered: {deliveredJobs.length}</span>
          </div>
        </div>

        {/* Quality Control & Readiness */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Ready for Release / QC</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-black text-gray-900 mt-2">
            {readyForDeliveryJobs.length} / {qcJobs.length}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            <span>{readyForDeliveryJobs.length} Ready for Gate Pass</span>
            <span> • </span>
            <span>{qcJobs.length} in QC</span>
          </div>
        </div>
      </div>

      {/* Action Alerts & Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600 text-white rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-900">
                {pendingApprovals.length} Authorization Request(s) Awaiting Owner Review
              </h3>
              <p className="text-[11px] text-amber-800">
                Rate deviations below Least Rate, special discount requests, and job cancellations require your decision.
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedView('approvals')}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer"
          >
            Review Approvals
          </button>
        </div>
      )}

      {/* Main Grid: Active Jobs Stream & Department Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Job Cards (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-red-600" />
              <h2 className="text-sm font-bold text-gray-900">Active Workshop Job Cards</h2>
              <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full text-[10px] font-bold">
                {activeJobs.length}
              </span>
            </div>
            <button
              onClick={() => setSelectedView('job_cards')}
              className="text-xs text-red-600 font-semibold hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-gray-100 overflow-x-auto">
            {activeJobs.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No active jobs currently in workshop.
              </div>
            ) : (
              activeJobs.slice(0, 6).map((job) => {
                const priorityStyles: Record<string, string> = {
                  urgent: 'bg-red-100 text-red-700 border-red-200',
                  vip: 'bg-purple-100 text-purple-700 border-purple-200',
                  high: 'bg-amber-100 text-amber-700 border-amber-200',
                  normal: 'bg-gray-100 text-gray-700 border-gray-200',
                };

                return (
                  <div
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-red-600">
                          {job.jobNumber}
                        </span>
                        <span className="font-bold text-xs text-gray-900">
                          {job.vehicleReg}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                            priorityStyles[job.priority]
                          }`}
                        >
                          {job.priority.toUpperCase()}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                          {job.department.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs text-gray-700 font-medium truncate max-w-md">
                        {job.vehicleDetails} • <span className="text-gray-500">{job.customerName}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 line-clamp-1">
                        Complaint: {job.customerComplaint}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-gray-900">
                        PKR {job.grandTotal.toLocaleString()}
                      </div>
                      <div className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-semibold mt-1 inline-block">
                        {job.status.replace(/_/g, ' ').toUpperCase()}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Department Health & Technician Productivity */}
        <div className="space-y-6">
          {/* Department Breakdown */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
              Department Workload
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="flex items-center gap-1.5 text-gray-700">
                    <Wrench className="w-3.5 h-3.5 text-amber-600" />
                    Mechanical Bay ({mechJobs.length} Jobs)
                  </span>
                  <span className="text-gray-900">{mechJobs.length}</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (mechJobs.length / Math.max(1, activeJobs.length)) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="flex items-center gap-1.5 text-gray-700">
                    <Paintbrush className="w-3.5 h-3.5 text-purple-600" />
                    Body & Paint Shop ({bodyJobs.length} Jobs)
                  </span>
                  <span className="text-gray-900">{bodyJobs.length}</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (bodyJobs.length / Math.max(1, activeJobs.length)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="text-gray-500">Quality Inspection (QC):</span>
              <span className="font-bold text-amber-600">{qcJobs.length} Vehicles</span>
            </div>
          </div>

          {/* Technician Roster Snapshot */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Technician Team
              </h3>
              <span className="text-[10px] text-gray-400 font-semibold">Active Roster</span>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {technicians.slice(0, 5).map((tech) => (
                <div key={tech.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center text-[10px]">
                      {tech.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-[11px]">{tech.name}</div>
                      <div className="text-[10px] text-gray-500 truncate max-w-[120px]">{tech.designation}</div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
