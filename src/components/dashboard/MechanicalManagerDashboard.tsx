import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard } from '../../types';
import {
  Wrench,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Plus,
  Package,
  CheckSquare,
  Sparkles,
} from 'lucide-react';

interface MechanicalManagerDashboardProps {
  onSelectJob: (job: JobCard) => void;
  onOpenQCModal: (job: JobCard) => void;
}

export const MechanicalManagerDashboard: React.FC<MechanicalManagerDashboardProps> = ({
  onSelectJob,
  onOpenQCModal,
}) => {
  const {
    jobCards,
    users,
    currentUser,
    assignTechnicianToService,
    approveAdditionalWork,
    setSelectedView,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  // Filter mechanical jobs
  const mechJobs = jobCards.filter(
    (j) =>
      (j.department === 'mechanical' || j.department === 'both') &&
      j.status !== 'vehicle_delivered' &&
      j.status !== 'cancelled'
  );

  const pendingAssignment = mechJobs.filter((j) =>
    j.services.some((s) => s.department === 'mechanical' && !s.assignedTechnicianId)
  );

  const workInProgress = mechJobs.filter((j) => j.status === 'work_in_progress');
  const additionalWorkPending = mechJobs.filter((j) =>
    j.services.some((s) => s.isAdditionalWork && !s.additionalWorkApproved)
  );
  const awaitingQC = mechJobs.filter((j) => j.status === 'work_completed' || j.status === 'quality_control');

  // Mechanical Staff
  const mechTechs = users.filter((u) => u.department === 'mechanical' && u.role.startsWith('technician_'));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-amber-600 text-white rounded-xl">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-full text-xs font-bold uppercase">
                Mechanical Department Control
              </span>
              <span className="text-xs text-gray-500 font-semibold">Manager: {currentUser.name}</span>
            </div>
            <h1 className="text-xl font-black text-gray-900 mt-1">
              Mechanical Bays & Technician Workstation
            </h1>
            <p className="text-xs text-gray-500">
              Control engine, brakes, drivetrain, suspension, AC/electrical & 3D wheel alignment job assignments.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedView('inventory')}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Package className="w-4 h-4 text-gray-600" />
            <span>Parts Requisitions</span>
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Pending Technician Assignment</div>
          <div className="text-xl font-black text-amber-600 mt-1">{pendingAssignment.length}</div>
          <div className="text-[11px] text-gray-400">Needs bay dispatch</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Work In Progress</div>
          <div className="text-xl font-black text-blue-600 mt-1">{workInProgress.length}</div>
          <div className="text-[11px] text-gray-400">Active in mechanical bays</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Additional Work Discovered</div>
          <div className="text-xl font-black text-red-600 mt-1">{additionalWorkPending.length}</div>
          <div className="text-[11px] text-gray-400">Requires manager review</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Completed / Awaiting QC</div>
          <div className="text-xl font-black text-emerald-600 mt-1">{awaitingQC.length}</div>
          <div className="text-[11px] text-gray-400">Ready for inspection</div>
        </div>
      </div>

      {/* Additional Work Approval Alerts */}
      {additionalWorkPending.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-red-900 uppercase">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>Additional Work Requests from Technicians ({additionalWorkPending.length})</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {additionalWorkPending.map((job) => {
              const pendingServices = job.services.filter((s) => s.isAdditionalWork && !s.additionalWorkApproved);
              return (
                <div key={job.id} className="p-3 bg-white border border-red-200 rounded-xl text-xs space-y-2">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-red-700 font-mono">{job.jobNumber} • {job.vehicleReg}</span>
                    <span className="text-gray-900">{job.vehicleDetails}</span>
                  </div>

                  {pendingServices.map((svc) => (
                    <div key={svc.id} className="p-2 bg-gray-50 rounded-lg text-[11px]">
                      <div className="font-semibold text-gray-900">{svc.serviceName}</div>
                      <div className="text-gray-500 mt-0.5">{svc.technicianNotes}</div>
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-200">
                        <span className="font-bold text-gray-900">PKR {svc.appliedRate.toLocaleString()}</span>
                        <button
                          onClick={() => approveAdditionalWork(job.id, svc.id)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-[10px] cursor-pointer"
                        >
                          Approve for Billing
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Grid: Mechanical Jobs Table & Technician Assignment Station */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Mechanical Jobs Manifest */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs font-bold text-gray-900 uppercase">
                Active Mechanical Work Queue ({mechJobs.length})
              </h3>
            </div>
            <span className="text-[11px] text-gray-500">Live Mechanical Bays</span>
          </div>

          <div className="divide-y divide-gray-100">
            {mechJobs.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No active mechanical jobs in queue.
              </div>
            ) : (
              mechJobs.map((job) => (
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
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold uppercase">
                          {job.status.replace(/_/g, ' ')}
                        </span>
                        {job.priority === 'urgent' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold animate-pulse">
                            URGENT
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-700 mt-1 font-medium">
                        {job.vehicleDetails} • <span className="text-gray-500">{job.customerName}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        <strong>Complaint:</strong> {job.customerComplaint}
                      </div>
                      {job.managerDiagnosis && (
                        <div className="text-[11px] text-amber-900 mt-0.5 bg-amber-50/60 p-1.5 rounded-md">
                          <strong>Diagnosis:</strong> {job.managerDiagnosis}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setPrintableTargetJob(job);
                          setPrintableDocType('mechanical_sheet');
                          setIsPrintModalOpen(true);
                        }}
                        title="Print Mechanical Job Sheet"
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 text-xs font-semibold"
                      >
                        Print Sheet
                      </button>
                      <button
                        onClick={() => onSelectJob(job)}
                        className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Manage Job
                      </button>
                    </div>
                  </div>

                  {/* Services & Technician Assignment Sub-Table */}
                  <div className="bg-gray-50 rounded-xl p-2.5 space-y-1.5 border border-gray-200/70">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Mechanical Services & Assignments
                    </div>
                    {job.services
                      .filter((s) => s.department === 'mechanical')
                      .map((svc) => (
                        <div
                          key={svc.id}
                          className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-200 text-xs"
                        >
                          <div>
                            <div className="font-bold text-gray-900 text-[11px]">{svc.serviceName}</div>
                            <div className="text-[10px] text-gray-500">
                              Category: {svc.category} • Rate: PKR {svc.appliedRate.toLocaleString()}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {svc.assignedTechnicianName ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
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
                                className="px-2 py-1 text-[11px] bg-red-50 border border-red-200 text-red-700 font-bold rounded-md focus:outline-none"
                              >
                                <option value="" disabled>Assign Technician...</option>
                                {mechTechs.map((tech) => (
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

        {/* Right Col: Mechanical Tech Roster & QC Station */}
        <div className="space-y-6">
          {/* Mechanical Specialists */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <span>Mechanical Staff Roster</span>
            </h3>

            <div className="space-y-2.5">
              {mechTechs.map((tech) => (
                <div key={tech.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs">
                  <div className="flex items-center justify-between font-bold text-gray-900">
                    <span>{tech.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      Available
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{tech.designation}</div>
                  <div className="text-[10px] text-gray-400 mt-1">Phone: {tech.phone}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Department Quality Signoff Note */}
          <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 text-xs space-y-2 text-amber-900">
            <h4 className="font-bold flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-amber-700" />
              Manager Verification Rule
            </h4>
            <p className="text-[11px] leading-relaxed">
              Every completed mechanical job must be road-tested, torque-verified, and passed through Quality Control (QC) before releasing to Cashier & Finance for billing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
