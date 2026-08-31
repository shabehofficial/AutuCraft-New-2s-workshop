import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard, JobCardStatus } from '../../types';
import {
  Kanban,
  Filter,
  Search,
  Car,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Printer,
} from 'lucide-react';

interface LiveStatusBoardProps {
  onSelectJob?: (job: JobCard) => void;
  onOpenNewJobModal?: () => void;
  onOpenJobDetail?: (job: JobCard) => void;
  onCreateJob?: () => void;
}

export const LiveStatusBoard: React.FC<LiveStatusBoardProps> = ({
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
    updateJobCardStatus,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  const [filterDept, setFilterDept] = useState<'all' | 'mechanical' | 'bodyshop'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // 17 Comprehensive Workshop Status Stages grouped into 6 logical Kanban Columns
  const columns: {
    id: string;
    title: string;
    statuses: JobCardStatus[];
    badgeColor: string;
  }[] = [
    {
      id: 'intake',
      title: 'Gate & Intake',
      statuses: ['vehicle_arrived', 'reception_inspection', 'job_card_created'],
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    },
    {
      id: 'assignment',
      title: 'Bay Assignment & Prep',
      statuses: ['department_assigned', 'manager_review', 'technician_assigned'],
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      id: 'in_progress',
      title: 'Work In Progress',
      statuses: ['work_in_progress', 'additional_work_required'],
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    {
      id: 'qc',
      title: 'Quality Inspection (QC)',
      statuses: ['work_completed', 'manager_verification', 'quality_control'],
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    {
      id: 'billing',
      title: 'Cashiering & Billing',
      statuses: ['ready_for_billing', 'invoice_generated', 'payment_pending'],
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    {
      id: 'delivery',
      title: 'Gate Pass & Delivered',
      statuses: ['ready_for_delivery', 'vehicle_delivered', 'job_closed'],
      badgeColor: 'bg-gray-100 text-gray-800 border-gray-200',
    },
  ];

  // Filter jobs
  const filteredJobs = jobCards.filter((j) => {
    if (filterDept !== 'all' && j.department !== filterDept && j.department !== 'both') return false;
    if (filterPriority !== 'all' && j.priority !== filterPriority) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match =
        j.jobNumber.toLowerCase().includes(q) ||
        j.vehicleReg.toLowerCase().includes(q) ||
        j.customerName.toLowerCase().includes(q) ||
        j.vehicleDetails.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Board Header & Controls */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <Kanban className="w-5 h-5 text-red-600" />
            <span>Live Workshop Status Board (17 Stages)</span>
          </h1>
          <p className="text-xs text-gray-500">
            Real-time visual tracker for all active vehicles through Gate, Bays, QC, Invoicing & Delivery.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter plate, job #, name..."
              className="pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </div>

          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value as any)}
            className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold"
          >
            <option value="all">All Departments</option>
            <option value="mechanical">Mechanical Bays</option>
            <option value="bodyshop">Body Shop</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="vip">VIP</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
          </select>

          <button
            onClick={onOpenNewJobModal}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs shadow-2xs cursor-pointer"
          >
            + New Job Card
          </button>
        </div>
      </div>

      {/* Kanban Board Columns Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 overflow-x-auto min-h-[calc(100vh-14rem)]">
        {columns.map((col) => {
          const colJobs = filteredJobs.filter((j) => col.statuses.includes(j.status));

          return (
            <div
              key={col.id}
              className="bg-gray-100/80 rounded-2xl p-2.5 flex flex-col border border-gray-200/80 min-w-[240px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-2 py-1.5 mb-2">
                <div className="font-bold text-xs text-gray-900">{col.title}</div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${col.badgeColor}`}
                >
                  {colJobs.length}
                </span>
              </div>

              {/* Job Cards Stream */}
              <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[calc(100vh-18rem)]">
                {colJobs.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-[11px] text-gray-400">
                    No jobs in this stage
                  </div>
                ) : (
                  colJobs.map((job) => (
                    <div
                      key={job.id}
                      onClick={() => onSelectJob(job)}
                      className="bg-white p-3 rounded-xl border border-gray-200/90 shadow-2xs hover:border-red-300 hover:shadow-xs cursor-pointer transition-all space-y-2 text-xs"
                    >
                      {/* Plate & Priority */}
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-600 text-[11px]">
                          {job.vehicleReg}
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                            job.priority === 'urgent'
                              ? 'bg-red-100 text-red-700 font-extrabold'
                              : job.priority === 'vip'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {job.priority}
                        </span>
                      </div>

                      {/* Job Number & Vehicle */}
                      <div>
                        <div className="font-bold text-gray-900 text-xs truncate">
                          {job.jobNumber}
                        </div>
                        <div className="text-[11px] text-gray-600 truncate">
                          {job.vehicleDetails}
                        </div>
                        <div className="text-[10px] text-gray-400 truncate">
                          {job.customerName}
                        </div>
                      </div>

                      {/* Sub Stage Tag */}
                      <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold uppercase truncate max-w-[120px]">
                          {job.status.replace(/_/g, ' ')}
                        </span>
                        <span className="font-mono font-bold text-gray-900">
                          PKR {job.grandTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
