import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard, JobCardStatus, UserRole } from '../../types';
import {
  X,
  Printer,
  Car,
  User,
  Wrench,
  Package,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  History,
  CheckSquare,
  Shield,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface JobCardDetailModalProps {
  job: JobCard | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenQCModal: (job: JobCard) => void;
}

export const JobCardDetailModal: React.FC<JobCardDetailModalProps> = ({
  job,
  isOpen,
  onClose,
  onOpenQCModal,
}) => {
  const {
    currentUser,
    users,
    updateJobCardStatus,
    assignTechnicianToService,
    updateServiceStatus,
    addPartToJob,
    parts,
    invoices,
    generateInvoice,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
    setPrintableInvoice,
  } = useDMS();

  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'parts' | 'qc' | 'photos'>('overview');

  // Add Part State
  const [showAddPart, setShowAddPart] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState('');
  const [partQty, setPartQty] = useState(1);

  if (!isOpen || !job) return null;

  const matchingInvoice = invoices.find((i) => i.jobCardId === job.id);
  const technicians = users.filter((u) => u.role.startsWith('technician_'));

  const handlePrint = (docType: any) => {
    setPrintableTargetJob(job);
    setPrintableDocType(docType);
    if (matchingInvoice) setPrintableInvoice(matchingInvoice);
    setIsPrintModalOpen(true);
  };

  const handleIssuePartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartId || partQty <= 0) return;
    addPartToJob(job.id, selectedPartId, partQty);
    setShowAddPart(false);
    setSelectedPartId('');
    setPartQty(1);
  };

  // Status transitions
  const canAdvanceStatus = (): JobCardStatus | null => {
    if (job.status === 'vehicle_arrived') return 'reception_inspection';
    if (job.status === 'reception_inspection') return 'job_card_created';
    if (job.status === 'job_card_created') return 'department_assigned';
    if (job.status === 'department_assigned') return 'technician_assigned';
    if (job.status === 'technician_assigned') return 'work_in_progress';
    if (job.status === 'work_in_progress') return 'work_completed';
    if (job.status === 'work_completed') return 'quality_control';
    if (job.status === 'quality_control') return 'ready_for_billing';
    if (job.status === 'ready_for_billing') return 'invoice_generated';
    if (job.status === 'invoice_generated') return 'ready_for_delivery';
    if (job.status === 'ready_for_delivery') return 'vehicle_delivered';
    return null;
  };

  const nextStatus = canAdvanceStatus();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-6">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-600 text-white rounded-xl">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm text-red-600">{job.jobNumber}</span>
                <span className="font-bold text-base text-gray-900">{job.vehicleReg}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 uppercase">
                  {job.status.replace(/_/g, ' ')}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-gray-200 text-gray-800 uppercase">
                  {job.priority} Priority
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {job.vehicleDetails} • Customer: {job.customerName} ({job.customerPhone})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Print Center Menu */}
            <div className="relative group">
              <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-4 h-4 text-gray-600" />
                <span>Print Document ▾</span>
              </button>
              <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-1 hidden group-hover:block">
                <button
                  onClick={() => handlePrint('job_card')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-gray-700 font-semibold"
                >
                  Official Job Card
                </button>
                <button
                  onClick={() => handlePrint('inspection_sheet')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-gray-700 font-semibold"
                >
                  Vehicle Intake Inspection Sheet
                </button>
                <button
                  onClick={() => handlePrint('mechanical_sheet')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-gray-700 font-semibold"
                >
                  Mechanical Job Order Sheet
                </button>
                <button
                  onClick={() => handlePrint('bodyshop_sheet')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-gray-700 font-semibold"
                >
                  Body & Paint Shop Sheet
                </button>
                <button
                  onClick={() => handlePrint('qc_report')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-gray-700 font-semibold"
                >
                  25-Point QC Certificate
                </button>
                <button
                  onClick={() => handlePrint('gate_pass')}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 rounded-lg text-red-600 font-bold"
                >
                  Delivery Gate Pass
                </button>
              </div>
            </div>

            {/* Advance Status Button */}
            {nextStatus && (
              <button
                onClick={() => {
                  if (nextStatus === 'quality_control') {
                    onOpenQCModal(job);
                  } else {
                    updateJobCardStatus(job.id, nextStatus, `Advanced stage to ${nextStatus}`);
                  }
                }}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Advance to: {nextStatus.replace(/_/g, ' ').toUpperCase()}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-white px-6 text-xs font-bold text-gray-500">
          {[
            { id: 'overview', label: 'Vehicle & Complaints' },
            { id: 'services', label: `Labour Services (${job.services.length})` },
            { id: 'parts', label: `Parts & Materials (${job.parts.length})` },
            { id: 'qc', label: 'Quality Control (QC)' },
            { id: 'photos', label: `Inspection Photos (${job.arrivalPhotos.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-4 border-b-2 cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'border-red-600 text-red-600 bg-red-50/20 font-black'
                  : 'border-transparent hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-5">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-500 block">Vehicle Category</span>
                  <span className="font-bold text-gray-900 text-[11px] block mt-0.5">
                    {job.vehicleCategory.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-500 block">Mileage In / Fuel</span>
                  <span className="font-bold text-gray-900 text-[11px] block mt-0.5 font-mono">
                    {job.mileageIn.toLocaleString()} KM • Fuel: {job.fuelLevel}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-500 block">Expected Delivery</span>
                  <span className="font-bold text-gray-900 text-[11px] block mt-0.5">
                    {job.expectedDeliveryDate}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-500 block">Total Est. Billing</span>
                  <span className="font-bold text-red-600 text-sm block mt-0.5 font-mono">
                    PKR {job.grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <span className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Customer Reported Complaint:
                </span>
                <p className="text-gray-700 leading-relaxed font-medium">{job.customerComplaint}</p>
              </div>

              {job.securityRemarks && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800">
                  <span className="font-bold">Security Remarks: </span>
                  <span>{job.securityRemarks}</span>
                </div>
              )}

              {/* Damage Schematic markers preview */}
              {job.damageMarkers && job.damageMarkers.length > 0 && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                  <span className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Recorded Vehicle Body Damage Points ({job.damageMarkers.length})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {job.damageMarkers.map((pt) => (
                      <div key={pt.id} className="p-2 bg-white rounded-lg border border-gray-200 text-[11px]">
                        <span className="font-bold text-red-600 uppercase">{pt.type}</span>: {pt.notes || pt.location}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SERVICES & LABOUR */}
          {activeTab === 'services' && (
            <div className="space-y-3 text-xs">
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden bg-white">
                <div className="p-3 bg-gray-50 font-bold text-gray-700 grid grid-cols-12 gap-2 text-[11px] uppercase">
                  <div className="col-span-4">Service Description</div>
                  <div className="col-span-2">Department</div>
                  <div className="col-span-3">Assigned Tech</div>
                  <div className="col-span-2">Rate (PKR)</div>
                  <div className="col-span-1 text-right">Status</div>
                </div>

                {job.services.map((svc) => (
                  <div key={svc.id} className="p-3 grid grid-cols-12 gap-2 items-center hover:bg-gray-50">
                    <div className="col-span-4">
                      <div className="font-bold text-gray-900">{svc.serviceName}</div>
                      <div className="text-[10px] text-gray-500">
                        Category: {svc.category}
                        {svc.isBelowLeastRate && (
                          <span className="text-red-600 font-bold ml-1.5">[Below Least Rate Flagged]</span>
                        )}
                      </div>
                      {svc.technicianNotes && (
                        <div className="text-[10px] text-emerald-700 mt-0.5">
                          Notes: {svc.technicianNotes}
                        </div>
                      )}
                    </div>

                    <div className="col-span-2">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px] uppercase">
                        {svc.department}
                      </span>
                    </div>

                    <div className="col-span-3">
                      {svc.assignedTechnicianName ? (
                        <span className="font-semibold text-gray-800">{svc.assignedTechnicianName}</span>
                      ) : (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) {
                              assignTechnicianToService(job.id, svc.id, e.target.value);
                            }
                          }}
                          className="px-2 py-1 text-[11px] bg-red-50 border border-red-200 text-red-700 font-bold rounded-md"
                        >
                          <option value="" disabled>Assign Tech...</option>
                          {technicians.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="col-span-2 font-mono font-bold text-gray-900">
                      PKR {svc.appliedRate.toLocaleString()}
                    </div>

                    <div className="col-span-1 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                          svc.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : svc.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {svc.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PARTS & MATERIALS */}
          {activeTab === 'parts' && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 uppercase">Issued Spare Parts & Materials</span>
                <button
                  onClick={() => setShowAddPart(true)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Issue Part to Job</span>
                </button>
              </div>

              {showAddPart && (
                <form onSubmit={handleIssuePartSubmit} className="p-4 bg-red-50/50 border border-red-200 rounded-xl space-y-3">
                  <div className="font-bold text-red-900">Issue Part from Inventory</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-gray-700 font-semibold mb-1">Select Part from Inventory *</label>
                      <select
                        required
                        value={selectedPartId}
                        onChange={(e) => setSelectedPartId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                      >
                        <option value="">-- Choose Spare Part --</option>
                        {parts.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.currentStock <= 0}>
                            [{p.partNumber}] {p.name} (Stock: {p.currentStock}) — PKR {p.sellingPrice.toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={partQty}
                        onChange={(e) => setPartQty(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono font-bold"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddPart(false)}
                      className="px-3 py-1 bg-gray-200 text-gray-700 font-bold rounded-lg text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1 bg-red-600 text-white font-bold rounded-lg text-xs shadow-xs"
                    >
                      Issue & Add to Job
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden bg-white">
                {job.parts.length === 0 ? (
                  <div className="py-8 text-center text-gray-400 text-xs">
                    No spare parts or materials currently issued to this job.
                  </div>
                ) : (
                  job.parts.map((p) => (
                    <div key={p.id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                      <div>
                        <div className="font-bold text-gray-900">{p.partName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">
                          Part #: {p.partNumber} • Qty: {p.quantity} @ PKR {p.unitPrice.toLocaleString()}
                        </div>
                      </div>
                      <div className="font-mono font-bold text-gray-900">
                        PKR {p.totalPrice.toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: QUALITY CONTROL */}
          {activeTab === 'qc' && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div>
                  <h3 className="font-bold text-gray-900 uppercase">Quality Control Station</h3>
                  <p className="text-gray-500 text-[11px]">
                    25-Point Comprehensive Mechanical & Body Shop Verification
                  </p>
                </div>
                <button
                  onClick={() => onOpenQCModal(job)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-xs cursor-pointer"
                >
                  Conduct QC Inspection
                </button>
              </div>

              {job.qcInspection ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      QC Result: {job.qcInspection.status.toUpperCase()}
                    </span>
                    <span>Inspector: {job.qcInspection.inspectorName}</span>
                  </div>
                  <div className="text-gray-700 text-[11px]">
                    <strong>Remarks:</strong> {job.qcInspection.notes}
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-gray-400 text-xs">
                  QC inspection has not been completed yet.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PHOTOS */}
          {activeTab === 'photos' && (
            <div className="space-y-3 text-xs">
              <div className="font-bold text-gray-900 uppercase">Inspection & Vehicle Photos</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {job.arrivalPhotos.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Arrival Photo ${i + 1}`}
                    className="w-full h-28 object-cover rounded-xl border border-gray-200"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Summary */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-gray-500">Labour: </span>
              <span className="font-mono font-bold text-gray-900">PKR {job.subtotalLabour.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">Parts: </span>
              <span className="font-mono font-bold text-gray-900">PKR {job.subtotalParts.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">Grand Total: </span>
              <span className="font-mono font-black text-red-600 text-sm">PKR {job.grandTotal.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 hover:bg-black text-white font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
