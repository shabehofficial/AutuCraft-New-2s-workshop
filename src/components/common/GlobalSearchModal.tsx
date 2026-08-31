import React, { useState, useEffect, useRef } from 'react';
import { useDMS } from '../../context/DMSContext';
import { Search, X, Car, User, FileText, Receipt, ArrowRight, Wrench } from 'lucide-react';
import { JobCard, Customer, Vehicle, Invoice } from '../../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectJob: (job: JobCard) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectJob,
}) => {
  const { jobCards, customers, vehicles, invoices, setSelectedView } = useDMS();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cleanQuery = query.toLowerCase().trim();

  // Search Results
  const matchingJobs = cleanQuery
    ? jobCards.filter(
        (j) =>
          j.jobNumber.toLowerCase().includes(cleanQuery) ||
          j.vehicleReg.toLowerCase().includes(cleanQuery) ||
          j.customerName.toLowerCase().includes(cleanQuery) ||
          j.customerPhone.toLowerCase().includes(cleanQuery) ||
          j.customerComplaint.toLowerCase().includes(cleanQuery) ||
          j.services.some((s) => s.serviceName.toLowerCase().includes(cleanQuery))
      )
    : [];

  const matchingCustomers = cleanQuery
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(cleanQuery) ||
          c.phone.toLowerCase().includes(cleanQuery) ||
          c.address.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchingVehicles = cleanQuery
    ? vehicles.filter(
        (v) =>
          v.registrationNumber.toLowerCase().includes(cleanQuery) ||
          v.make.toLowerCase().includes(cleanQuery) ||
          v.model.toLowerCase().includes(cleanQuery) ||
          v.vinChassis.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchingInvoices = cleanQuery
    ? invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(cleanQuery) ||
          i.jobNumber.toLowerCase().includes(cleanQuery) ||
          i.customerName.toLowerCase().includes(cleanQuery) ||
          i.vehicleReg.toLowerCase().includes(cleanQuery)
      )
    : [];

  const totalResults =
    matchingJobs.length + matchingCustomers.length + matchingVehicles.length + matchingInvoices.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Header */}
        <div className="flex items-center px-4 py-3.5 border-b border-gray-200 bg-gray-50/50">
          <Search className="w-5 h-5 text-red-600 shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search registration plate, customer name, phone, Job Card #, Invoice #, VIN..."
            className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-gray-400 hover:text-gray-600 p-1 mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2 py-1 text-xs font-semibold text-gray-500 hover:text-gray-900 bg-gray-200/70 rounded-md"
          >
            Esc
          </button>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-4 space-y-4 divide-y divide-gray-100">
          {cleanQuery === '' ? (
            <div className="py-12 text-center text-gray-400 text-xs">
              <Search className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="font-semibold text-gray-700">Quick Global Search</p>
              <p className="mt-1">
                Type registration number (e.g. <span className="font-mono text-red-600 font-bold">GAZ-23-8899</span>),
                customer name, phone or Job Card #
              </p>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-gray-400 text-xs">
              No matching records found for "{query}"
            </div>
          ) : (
            <>
              {/* Job Cards */}
              {matchingJobs.length > 0 && (
                <div className="pt-2 first:pt-0">
                  <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-red-600" />
                    Job Cards ({matchingJobs.length})
                  </div>
                  <div className="space-y-1.5">
                    {matchingJobs.map((job) => (
                      <div
                        key={job.id}
                        onClick={() => {
                          onSelectJob(job);
                          onClose();
                        }}
                        className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-red-50/50 border border-gray-200/80 hover:border-red-200 cursor-pointer transition-all"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-red-600">
                              {job.jobNumber}
                            </span>
                            <span className="font-bold text-xs text-gray-900">
                              {job.vehicleReg}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 font-semibold uppercase">
                              {job.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mt-1">
                            {job.customerName} • {job.customerPhone} • {job.vehicleDetails}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-red-600 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customers */}
              {matchingCustomers.length > 0 && (
                <div className="pt-3">
                  <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Customers ({matchingCustomers.length})
                  </div>
                  <div className="space-y-1.5">
                    {matchingCustomers.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedView('customers');
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 cursor-pointer"
                      >
                        <div>
                          <span className="font-bold text-xs text-gray-900">{c.name}</span>
                          <span className="text-xs text-gray-500 ml-2">{c.phone}</span>
                          <div className="text-[11px] text-gray-500">{c.address}, {c.city}</div>
                        </div>
                        <span className="text-xs font-semibold text-gray-600">
                          {c.totalVisits} visits
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vehicles */}
              {matchingVehicles.length > 0 && (
                <div className="pt-3">
                  <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-emerald-600" />
                    Vehicles ({matchingVehicles.length})
                  </div>
                  <div className="space-y-1.5">
                    {matchingVehicles.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200"
                      >
                        <div>
                          <span className="font-mono font-bold text-xs text-gray-900">
                            {v.registrationNumber}
                          </span>
                          <span className="text-xs text-gray-600 ml-2">
                            {v.make} {v.model} ({v.year} - {v.variant})
                          </span>
                          <div className="text-[10px] text-gray-400 font-mono">
                            VIN: {v.vinChassis} | Engine: {v.engineNumber}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-gray-700">
                          {v.currentMileage.toLocaleString()} km
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Invoices */}
              {matchingInvoices.length > 0 && (
                <div className="pt-3">
                  <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-purple-600" />
                    Invoices ({matchingInvoices.length})
                  </div>
                  <div className="space-y-1.5">
                    {matchingInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        onClick={() => {
                          setSelectedView('finance');
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 cursor-pointer"
                      >
                        <div>
                          <span className="font-mono font-bold text-xs text-purple-700">
                            {inv.invoiceNumber}
                          </span>
                          <span className="text-xs text-gray-600 ml-2">{inv.customerName}</span>
                          <div className="text-[11px] text-gray-500">
                            Job: {inv.jobNumber} • {inv.vehicleReg}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-gray-900">
                            PKR {inv.grandTotal.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-gray-500">
                            Bal: PKR {inv.balance.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
