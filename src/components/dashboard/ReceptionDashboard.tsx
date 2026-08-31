import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard } from '../../types';
import {
  Users,
  Car,
  FileText,
  PlusCircle,
  Search,
  CheckCircle2,
  Clock,
  Calendar,
  Phone,
  Tag,
  AlertCircle,
} from 'lucide-react';

interface ReceptionDashboardProps {
  onSelectJob: (job: JobCard) => void;
  onOpenNewJobModal: () => void;
}

export const ReceptionDashboard: React.FC<ReceptionDashboardProps> = ({
  onSelectJob,
  onOpenNewJobModal,
}) => {
  const {
    jobCards,
    customers,
    vehicles,
    reminders,
    currentUser,
    setSelectedView,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  const [customerSearch, setCustomerSearch] = useState('');

  // Queue stages for Reception
  const arrivedQueue = jobCards.filter((j) => j.status === 'vehicle_arrived' || j.status === 'reception_inspection');
  const activeIntake = jobCards.filter((j) => j.status !== 'vehicle_delivered' && j.status !== 'cancelled');
  const readyForDelivery = jobCards.filter((j) => j.status === 'ready_for_delivery');
  const pendingReminders = reminders.filter((r) => r.status === 'pending');

  const filteredCustomers = customerSearch
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
          c.phone.includes(customerSearch)
      )
    : customers;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-bold uppercase">
              Reception & Front Desk Advisor
            </span>
            <span className="text-xs text-gray-500 font-medium">Service Advisor: {currentUser.name}</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Customer Intake & Job Card Desk
          </h1>
          <p className="text-xs text-gray-500">
            Intake customer complaints, register vehicles, build estimates with Master Rates, and track service delivery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedView('customers')}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Users className="w-4 h-4 text-gray-600" />
            <span>Customer CRM</span>
          </button>
          <button
            onClick={onOpenNewJobModal}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Job Card</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Arrived at Gate</div>
          <div className="text-xl font-black text-red-600 mt-1">{arrivedQueue.length}</div>
          <div className="text-[11px] text-gray-400">Awaiting Job Card creation</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Active in Workshop</div>
          <div className="text-xl font-black text-gray-900 mt-1">{activeIntake.length}</div>
          <div className="text-[11px] text-gray-400">Vehicles in service bays</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Ready for Delivery</div>
          <div className="text-xl font-black text-emerald-600 mt-1">{readyForDelivery.length}</div>
          <div className="text-[11px] text-gray-400">Customer notification ready</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Due Reminders</div>
          <div className="text-xl font-black text-blue-600 mt-1">{pendingReminders.length}</div>
          <div className="text-[11px] text-gray-400">Scheduled maintenance</div>
        </div>
      </div>

      {/* Main Grid: Incoming Vehicle Queue & Quick CRM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Arrived & Intake Queue */}
        <div className="lg:col-span-2 space-y-6">
          {/* Incoming / Arrived Queue */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="w-4.5 h-4.5 text-red-600" />
                <h3 className="text-xs font-bold text-gray-900 uppercase">
                  Vehicles Awaiting Intake ({arrivedQueue.length})
                </h3>
              </div>
              <button
                onClick={onOpenNewJobModal}
                className="text-xs text-red-600 font-bold hover:underline"
              >
                + New Job Card
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {arrivedQueue.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  No vehicles currently waiting in the gate arrival queue.
                </div>
              ) : (
                arrivedQueue.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 hover:bg-gray-50 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-red-600">
                          {job.vehicleReg}
                        </span>
                        <span className="font-bold text-xs text-gray-900">{job.jobNumber}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                          Arrival Logged
                        </span>
                      </div>
                      <div className="text-xs text-gray-700 mt-1 font-medium">
                        {job.vehicleDetails} • <span className="text-gray-500">{job.customerName}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        Complaint: {job.customerComplaint}
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectJob(job)}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer shrink-0"
                    >
                      Complete Intake
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Job Cards */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-gray-700" />
                <h3 className="text-xs font-bold text-gray-900 uppercase">
                  All Active Workshop Jobs ({activeIntake.length})
                </h3>
              </div>
              <button
                onClick={() => setSelectedView('job_cards')}
                className="text-xs text-gray-600 font-semibold hover:text-gray-900"
              >
                View Registry
              </button>
            </div>

            <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
              {activeIntake.map((job) => (
                <div
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className="p-3.5 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-red-600">{job.vehicleReg}</span>
                      <span className="font-bold text-gray-900">{job.jobNumber}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold uppercase">
                        {job.department}
                      </span>
                    </div>
                    <div className="text-gray-600 mt-0.5">
                      {job.customerName} ({job.customerPhone}) • {job.vehicleDetails}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-bold uppercase">
                      {job.status.replace(/_/g, ' ')}
                    </span>
                    <div className="text-[10px] text-gray-400 mt-1 font-mono">
                      PKR {job.grandTotal.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Customer CRM Quick Search & Service Reminders */}
        <div className="space-y-6">
          {/* Customer Lookup Card */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Customer Lookup
              </h3>
              <button
                onClick={() => setSelectedView('customers')}
                className="text-[11px] text-red-600 font-semibold hover:underline"
              >
                + Add Customer
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search name or phone..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {filteredCustomers.slice(0, 5).map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => setSelectedView('customers')}
                  className="p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 cursor-pointer text-xs transition-colors"
                >
                  <div className="flex items-center justify-between font-bold text-gray-900">
                    <span>{cust.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold uppercase">
                      {cust.customerType}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3 text-gray-400" />
                    <span>{cust.phone}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    Total Visits: {cust.totalVisits} • Spent: PKR {cust.totalSpent.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Rate Lookup Reference */}
          <div className="bg-red-50/50 p-4 rounded-2xl border border-red-200 shadow-2xs">
            <h3 className="text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-red-600" />
              AutoCraft Rate Rules
            </h3>
            <p className="text-[11px] text-red-800 mt-1 leading-relaxed">
              Standardized Actual and Least rates are enforced automatically according to vehicle category:
            </p>
            <ul className="text-[10px] text-red-900 space-y-1 mt-2 font-medium">
              <li>• <strong>Tier 1:</strong> Cars & Sedans ≤1800cc</li>
              <li>• <strong>Tier 2:</strong> SUVs (Hilux, Fortuner, Vigo)</li>
              <li>• <strong>Tier 3:</strong> Land Cruiser / Prado / Hiace</li>
            </ul>
            <button
              onClick={() => setSelectedView('rate_card')}
              className="mt-3 w-full py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Browse Full Rate List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
