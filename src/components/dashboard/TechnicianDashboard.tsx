import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard } from '../../types';
import {
  Wrench,
  CheckCircle2,
  Clock,
  Play,
  Pause,
  AlertTriangle,
  FileText,
  Package,
  PlusCircle,
  Camera,
  Car,
} from 'lucide-react';

interface TechnicianDashboardProps {
  onSelectJob: (job: JobCard) => void;
}

export const TechnicianDashboard: React.FC<TechnicianDashboardProps> = ({ onSelectJob }) => {
  const {
    jobCards,
    currentUser,
    updateServiceStatus,
    requestAdditionalWork,
    rateList,
  } = useDMS();

  const [activeNotes, setActiveNotes] = useState<Record<string, string>>({});
  const [showAddWorkModal, setShowAddWorkModal] = useState<string | null>(null);
  const [selectedAddRateId, setSelectedAddRateId] = useState('');
  const [addWorkReason, setAddWorkReason] = useState('');

  // Filter jobs assigned to the current technician
  const assignedJobs = jobCards.filter((job) =>
    job.services.some((s) => s.assignedTechnicianId === currentUser.id)
  );

  const pendingTasks = assignedJobs.filter((job) =>
    job.services.some(
      (s) => s.assignedTechnicianId === currentUser.id && (s.status === 'pending' || s.status === 'in_progress')
    )
  );

  const completedToday = assignedJobs.filter((job) =>
    job.services.some((s) => s.assignedTechnicianId === currentUser.id && s.status === 'completed')
  );

  const handleStartTask = (jobId: string, serviceItemId: string) => {
    updateServiceStatus(jobId, serviceItemId, 'in_progress');
  };

  const handleCompleteTask = (jobId: string, serviceItemId: string) => {
    const notes = activeNotes[serviceItemId];
    updateServiceStatus(jobId, serviceItemId, 'completed', notes);
  };

  const handleRequestAdditional = (jobId: string) => {
    if (!selectedAddRateId || !addWorkReason) return;
    requestAdditionalWork(jobId, selectedAddRateId, addWorkReason);
    setShowAddWorkModal(null);
    setSelectedAddRateId('');
    setAddWorkReason('');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Welcome Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
                Technician Station
              </span>
              <span className="text-xs text-gray-500 font-semibold">{currentUser.designation}</span>
            </div>
            <h1 className="text-lg font-black text-gray-900 mt-0.5">
              Assigned Work Queue — {currentUser.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 bg-gray-100 rounded-xl text-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase">Pending Tasks</span>
            <div className="text-base font-black text-gray-900">{pendingTasks.length}</div>
          </div>
          <div className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-center">
            <span className="text-[10px] font-bold uppercase">Completed</span>
            <div className="text-base font-black">{completedToday.length}</div>
          </div>
        </div>
      </div>

      {/* Assigned Tasks Stream */}
      <div className="space-y-4">
        {assignedJobs.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center text-gray-400 text-xs">
            <Wrench className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="font-bold text-gray-700 text-sm">No Active Tasks Assigned</p>
            <p className="mt-1">
              Your department manager will assign incoming vehicles to your bay.
            </p>
          </div>
        ) : (
          assignedJobs.map((job) => {
            const myServices = job.services.filter((s) => s.assignedTechnicianId === currentUser.id);

            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden"
              >
                {/* Job Header */}
                <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-red-600">{job.vehicleReg}</span>
                      <span className="font-bold text-xs text-gray-900">{job.jobNumber}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-800 font-semibold uppercase">
                        {job.priority} Priority
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-gray-800 mt-1">
                      {job.vehicleDetails}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      <strong>Customer Complaint:</strong> {job.customerComplaint}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAddWorkModal(job.id)}
                      className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-amber-700" />
                      <span>Request Additional Work</span>
                    </button>
                    <button
                      onClick={() => onSelectJob(job)}
                      className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      View Job Card
                    </button>
                  </div>
                </div>

                {/* Assigned Services List */}
                <div className="p-4 divide-y divide-gray-100">
                  {myServices.map((svc) => (
                    <div key={svc.id} className="py-3 first:pt-0 last:pb-0 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-sm text-gray-900">{svc.serviceName}</div>
                          <div className="text-xs text-gray-500">
                            Category: {svc.category} • Vehicle Category: {job.vehicleCategory.replace(/_/g, ' ')}
                          </div>
                        </div>

                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                            svc.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : svc.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {svc.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Technician Diagnosis & Action Box */}
                      <div className="bg-gray-50 p-3 rounded-xl space-y-2 border border-gray-200/60">
                        <label className="block text-[11px] font-bold text-gray-600">
                          Work Performed / Diagnostic Remarks:
                        </label>
                        <input
                          type="text"
                          defaultValue={svc.technicianNotes || ''}
                          placeholder="e.g. Flushed brake fluid, cleaned caliper pins, torqued lugs to 110Nm"
                          onChange={(e) => setActiveNotes({ ...activeNotes, [svc.id]: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                        />

                        <div className="flex items-center justify-end gap-2 pt-1">
                          {svc.status === 'pending' && (
                            <button
                              onClick={() => handleStartTask(job.id, svc.id)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Start Task</span>
                            </button>
                          )}

                          {svc.status === 'in_progress' && (
                            <button
                              onClick={() => handleCompleteTask(job.id, svc.id)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark Task Completed</span>
                            </button>
                          )}

                          {svc.status === 'completed' && (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Completed & Verified</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Additional Work Discovery Modal */}
      {showAddWorkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
                <AlertTriangle className="w-5 h-5" />
                <span>Request Additional Work</span>
              </div>
              <button
                onClick={() => setShowAddWorkModal(null)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Required Service *</label>
                <select
                  value={selectedAddRateId}
                  onChange={(e) => setSelectedAddRateId(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
                >
                  <option value="">-- Choose from AutoCraft Master Rate List --</option>
                  {rateList.map((rate) => (
                    <option key={rate.id} value={rate.id}>
                      [{rate.category}] {rate.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Reason for Additional Work (Defect Discovered during inspection) *
                </label>
                <textarea
                  rows={3}
                  value={addWorkReason}
                  onChange={(e) => setAddWorkReason(e.target.value)}
                  placeholder="e.g. Front lower ball joints found torn and leaking grease during suspension inspection."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
                <strong>Process:</strong> This request will be immediately dispatched to your Department Manager. Once approved and confirmed with the customer, it will be added to the official billing.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setShowAddWorkModal(null)}
                className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestAdditional(showAddWorkModal)}
                disabled={!selectedAddRateId || !addWorkReason}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs"
              >
                Submit Request to Manager
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
