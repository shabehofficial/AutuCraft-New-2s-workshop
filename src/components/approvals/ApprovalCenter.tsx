import React from 'react';
import { useDMS } from '../../context/DMSContext';
import { Clock, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';

export const ApprovalCenter: React.FC = () => {
  const { approvals, handleApproval, currentUser, jobCards } = useDMS();

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const pastApprovals = approvals.filter((a) => a.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
              Authorization & Governance Matrix
            </span>
            <span className="text-xs text-gray-500 font-semibold">Owner Oversight Station</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Workshop Approval & Rate Exception Center
          </h1>
          <p className="text-xs text-gray-500">
            Authorize or reject rate deviations below Least Rate, special discount requests, job cancellations, and refunds.
          </p>
        </div>

        <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-center">
          <span className="text-[10px] text-amber-800 font-bold uppercase">Pending Decision</span>
          <div className="text-lg font-black text-amber-900">{pendingApprovals.length}</div>
        </div>
      </div>

      {/* Pending Approvals Stream */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>Pending Approvals Requiring Authorization ({pendingApprovals.length})</span>
        </h2>

        {pendingApprovals.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center text-gray-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-bold text-gray-700 text-sm">All Clear — No Pending Approvals</p>
            <p className="mt-1">All rate quotations and discount requests are currently within standard workshop thresholds.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingApprovals.map((req) => {
              const matchedJob = jobCards.find((j) => j.id === req.jobCardId);

              return (
                <div
                  key={req.id}
                  className="bg-white p-5 rounded-2xl border border-amber-300 shadow-xs space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px] uppercase">
                        {req.type.replace(/_/g, ' ')}
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm mt-1">
                        {req.jobNumber ? `Job: ${req.jobNumber}` : `Approval Request`}
                      </h3>
                      {matchedJob && (
                        <div className="text-gray-600 font-medium mt-0.5">
                          {matchedJob.vehicleReg} ({matchedJob.jobNumber}) • {matchedJob.vehicleDetails}
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{req.requestedAt}</span>
                  </div>

                  {/* Financial Difference Box */}
                  {(req.originalValue !== undefined || req.requestedValue !== undefined) && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Standard / Least Rate:</span>
                        <span className="font-mono font-bold text-gray-900">
                          PKR {(req.originalValue || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Advisor Quoted Rate:</span>
                        <span className="font-mono font-bold text-red-600">
                          PKR {(req.requestedValue || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="pt-1 border-t border-amber-200/60 flex justify-between font-bold">
                        <span className="text-amber-900">Deviation:</span>
                        <span className="font-mono text-red-700">
                          - PKR {((req.originalValue || 0) - (req.requestedValue || 0)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] text-gray-600">
                    <strong>Reason:</strong> {req.reason}
                    <div className="text-[10px] text-gray-400 mt-0.5">Requested by: {req.requestedByName}</div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => handleApproval(req.id, 'rejected', 'Declined by Owner. Must charge standard rate.')}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5 text-gray-500" />
                      <span>Reject</span>
                    </button>
                    <button
                      onClick={() => handleApproval(req.id, 'approved', 'Authorized by Owner.')}
                      className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Authorize Exception</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Historical Approvals */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-xs font-bold text-gray-900 uppercase">Approval Decisions History ({pastApprovals.length})</h3>
        </div>

        <div className="divide-y divide-gray-100 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/80 text-gray-500 font-bold text-[10px] uppercase">
              <tr>
                <th className="p-3">Type</th>
                <th className="p-3">Job / Details</th>
                <th className="p-3">Requested By</th>
                <th className="p-3">Decision</th>
                <th className="p-3">Actioned At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pastApprovals.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="p-3 font-semibold uppercase text-[10px] text-gray-600">
                    {req.type.replace(/_/g, ' ')}
                  </td>
                  <td className="p-3 font-bold text-gray-900">{req.jobNumber || req.reason}</td>
                  <td className="p-3 text-gray-600">{req.requestedByName}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="p-3 text-gray-400 font-mono text-[10px]">{req.actionTakenAt || req.requestedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
