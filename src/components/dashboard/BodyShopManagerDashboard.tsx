import React from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard } from '../../types';
import {
  Paintbrush,
  Printer,
  Users,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  Layers,
  CheckSquare,
} from 'lucide-react';

interface BodyShopManagerDashboardProps {
  onSelectJob: (job: JobCard) => void;
  onOpenQCModal: (job: JobCard) => void;
}

export const BodyShopManagerDashboard: React.FC<BodyShopManagerDashboardProps> = ({
  onSelectJob,
  onOpenQCModal,
}) => {
  const {
    jobCards,
    users,
    currentUser,
    assignTechnicianToService,
    setSelectedView,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  // Filter Body Shop jobs
  const bodyShopJobs = jobCards.filter(
    (j) =>
      (j.department === 'bodyshop' || j.department === 'both') &&
      j.status !== 'vehicle_delivered' &&
      j.status !== 'cancelled'
  );

  const denterJobs = bodyShopJobs.filter((j) =>
    j.services.some((s) => s.category.includes('Denting') || s.serviceName.toLowerCase().includes('dent'))
  );

  const paintJobs = bodyShopJobs.filter((j) =>
    j.services.some((s) => s.category.includes('Paint') || s.serviceName.toLowerCase().includes('paint'))
  );

  const detailWashJobs = bodyShopJobs.filter((j) =>
    j.services.some((s) => s.serviceName.toLowerCase().includes('wash') || s.serviceName.toLowerCase().includes('detail') || s.serviceName.toLowerCase().includes('ceramic'))
  );

  // Body Shop Staff
  const bodyTechs = users.filter((u) => u.department === 'bodyshop' && u.role.startsWith('technician_'));

  const handlePrintBodySheet = (job: JobCard) => {
    setPrintableTargetJob(job);
    setPrintableDocType('bodyshop_sheet');
    setIsPrintModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-purple-600 text-white rounded-xl">
            <Paintbrush className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-purple-100 text-purple-900 rounded-full text-xs font-bold uppercase">
                Body & Paint Department
              </span>
              <span className="text-xs text-gray-500 font-semibold">Manager: {currentUser.name}</span>
            </div>
            <h1 className="text-xl font-black text-gray-900 mt-1">
              Body Shop, Oven Bake Paint & Detailing Center
            </h1>
            <p className="text-xs text-gray-500">
              Manage denting panel alignment, 2K baked oven painting, ceramic detailing and vehicle wash sheets.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-purple-50 border border-purple-200 rounded-xl text-center">
            <span className="text-[10px] text-purple-700 font-bold uppercase">Body Jobs Active</span>
            <div className="text-lg font-black text-purple-900">{bodyShopJobs.length}</div>
          </div>
        </div>
      </div>

      {/* Printed Job Sheet Mandate Notice */}
      <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl flex items-start gap-3">
        <Printer className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div className="text-xs text-purple-950 space-y-1">
          <h3 className="font-bold">Body Shop Printed Job Sheet Workflow (Standard Operating Procedure)</h3>
          <p className="text-[11px] text-purple-900 leading-relaxed">
            In accordance with workshop guidelines, Body Shop technicians execute work via <strong>Printed Job Sheets</strong>.
            Assign the Denter, Painter, Detailer, or Washer, click <strong>Print Sheet</strong> to hand physical paperwork to the bay, and enter completion updates into the DMS upon return.
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Denting Panel Jobs</div>
          <div className="text-xl font-black text-orange-600 mt-1">{denterJobs.length}</div>
          <div className="text-[11px] text-gray-400">Panel pulling & repair</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Baked Oven Paint Jobs</div>
          <div className="text-xl font-black text-pink-600 mt-1">{paintJobs.length}</div>
          <div className="text-[11px] text-gray-400">Booth preparation & 2K clear</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Detailing & Car Wash</div>
          <div className="text-xl font-black text-teal-600 mt-1">{detailWashJobs.length}</div>
          <div className="text-[11px] text-gray-400">Compound, ceramic & wash</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Ready for QC Sign-Off</div>
          <div className="text-xl font-black text-emerald-600 mt-1">
            {bodyShopJobs.filter((j) => j.status === 'work_completed' || j.status === 'quality_control').length}
          </div>
          <div className="text-[11px] text-gray-400">Paint inspection station</div>
        </div>
      </div>

      {/* Main Grid: Body Shop Jobs (Left 2 Cols) & Staff Roster (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Body Shop Work Queue with 1-Click Print */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Paintbrush className="w-4 h-4 text-purple-600" />
              <h3 className="text-xs font-bold text-gray-900 uppercase">
                Active Body Shop Job Orders ({bodyShopJobs.length})
              </h3>
            </div>
            <span className="text-[11px] text-gray-500">Printable Job Order Sheets</span>
          </div>

          <div className="divide-y divide-gray-100">
            {bodyShopJobs.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No active body shop jobs currently in queue.
              </div>
            ) : (
              bodyShopJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 hover:bg-gray-50/70 transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-red-600">
                          {job.jobNumber}
                        </span>
                        <span className="font-bold text-xs text-gray-900">{job.vehicleReg}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold uppercase">
                          {job.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-gray-700 mt-1 font-medium">
                        {job.vehicleDetails} • <span className="text-gray-500">{job.customerName}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        <strong>Required Work:</strong> {job.customerComplaint}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handlePrintBodySheet(job)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Job Sheet</span>
                      </button>
                      <button
                        onClick={() => onSelectJob(job)}
                        className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        DMS Details
                      </button>
                    </div>
                  </div>

                  {/* Body Shop Services & Staff Assignment */}
                  <div className="bg-gray-50 rounded-xl p-2.5 space-y-1.5 border border-gray-200/70">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Body Shop Services & Assignments
                    </div>
                    {job.services
                      .filter((s) => s.department === 'bodyshop')
                      .map((svc) => (
                        <div
                          key={svc.id}
                          className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-200 text-xs"
                        >
                          <div>
                            <div className="font-bold text-gray-900 text-[11px]">{svc.serviceName}</div>
                            <div className="text-[10px] text-gray-500">
                              Rate: PKR {svc.appliedRate.toLocaleString()} • Suggested: {svc.assignedDesignation}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {svc.assignedTechnicianName ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-semibold">
                                {svc.assignedTechnicianName}
                              </span>
                            ) : (
                              <select
                                defaultValue=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    assignTechnicianToService(job.id, svc.id, e.target.value);
                                  }
                                }}
                                className="px-2 py-1 text-[11px] bg-purple-50 border border-purple-200 text-purple-800 font-bold rounded-md focus:outline-none"
                              >
                                <option value="" disabled>Assign Technician...</option>
                                {bodyTechs.map((tech) => (
                                  <option key={tech.id} value={tech.id}>
                                    {tech.name} ({tech.designation})
                                  </option>
                                ))}
                              </select>
                            )}

                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                svc.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : svc.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {svc.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Body Shop Staff Roster */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              <span>Body Shop Specialists</span>
            </h3>

            <div className="space-y-2.5">
              {bodyTechs.map((tech) => (
                <div key={tech.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs">
                  <div className="flex items-center justify-between font-bold text-gray-900">
                    <span>{tech.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">
                      Active
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{tech.designation}</div>
                  <div className="text-[10px] text-gray-400 mt-1">Phone: {tech.phone}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 text-xs space-y-2 text-purple-950">
            <h4 className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-700" />
              Baked Oven Paint Quality Rules
            </h4>
            <p className="text-[11px] leading-relaxed">
              All panel paint jobs require 2K high-solids clearcoat and a minimum 60°C oven bake cycle for 45 minutes to guarantee factory gloss and scratch resistance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
