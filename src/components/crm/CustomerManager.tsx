import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { Customer, Vehicle } from '../../types';
import { Users, Search, Plus, Phone, MapPin, Car, History, DollarSign, Calendar } from 'lucide-react';

export const CustomerManager: React.FC = () => {
  const { customers, vehicles, jobCards, addCustomer, setSelectedView } = useDMS();
  const [search, setSearch] = useState('');
  const [selectedCust, setSelectedCust] = useState<Customer | null>(customers[0] || null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Customer Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Gujranwala');
  const [customerType, setCustomerType] = useState<'retail' | 'fleet' | 'vip' | 'corporate'>('retail');

  const filteredCustomers = customers.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.address.toLowerCase().includes(q);
  });

  const customerVehicles = selectedCust
    ? vehicles.filter((v) => v.customerId === selectedCust.id)
    : [];

  const customerJobs = selectedCust
    ? jobCards.filter((j) => j.customerId === selectedCust.id)
    : [];

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const newC = addCustomer({
      name,
      phone,
      address,
      city: 'Gujranwala',
      customerType,
    });

    setSelectedCust(newC);
    setShowAddModal(false);
    setName('');
    setPhone('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-bold uppercase">
              Customer CRM & Fleet Accounts
            </span>
            <span className="text-xs text-gray-500 font-semibold">AutoCraft Gujranwala Client Registry</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Customer Relationship & Vehicle History Center
          </h1>
          <p className="text-xs text-gray-500">
            Maintain customer records, fleet accounts, linked vehicles and past maintenance history.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Customer</span>
        </button>
      </div>

      {/* Main Grid: Customer List (Left) & Customer Details with History (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Customer Directory */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 bg-gray-50 border-b border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-900 uppercase">Customer Directory</span>
              <span className="text-[10px] text-gray-500 font-semibold">{customers.length} total</span>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, city..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-100 overflow-y-auto max-h-[calc(100vh-20rem)]">
            {filteredCustomers.map((cust) => {
              const isSelected = selectedCust?.id === cust.id;
              return (
                <div
                  key={cust.id}
                  onClick={() => setSelectedCust(cust)}
                  className={`p-3.5 cursor-pointer transition-colors text-xs ${
                    isSelected ? 'bg-red-50/60 border-l-4 border-red-600 font-medium' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{cust.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700 font-bold uppercase">
                      {cust.customerType}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-600 mt-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-gray-400" />
                    <span>{cust.phone}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{cust.address}, {cust.city}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Customer Profile, Linked Vehicles & Service History */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCust ? (
            <>
              {/* Profile Card */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                      {selectedCust.customerType} Account
                    </span>
                    <h2 className="text-lg font-black text-gray-900 mt-1">{selectedCust.name}</h2>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {selectedCust.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {selectedCust.address}, {selectedCust.city}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-gray-500 font-semibold">Total Lifetime Spend</div>
                    <div className="text-lg font-black text-emerald-700 font-mono">
                      PKR {selectedCust.totalSpent.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-gray-400 font-medium">
                      {selectedCust.totalVisits} Workshop Visits
                    </div>
                  </div>
                </div>
              </div>

              {/* Linked Vehicles */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Car className="w-4 h-4 text-red-600" />
                  <span>Registered Fleet / Vehicles ({customerVehicles.length})</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {customerVehicles.map((v) => (
                    <div key={v.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-600">{v.registrationNumber}</span>
                        <span className="text-[10px] font-semibold text-gray-500">{v.year}</span>
                      </div>
                      <div className="font-bold text-gray-900">
                        {v.make} {v.model} ({v.variant})
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono">
                        VIN: {v.vinChassis} • Engine: {v.engineNumber}
                      </div>
                      <div className="text-[10px] text-gray-600 font-semibold pt-1 border-t border-gray-200">
                        Current Odometer: {v.currentMileage.toLocaleString()} KM
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Job Card Maintenance History */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-xs font-bold text-gray-900 uppercase">
                    Maintenance & Service History ({customerJobs.length})
                  </h3>
                </div>

                <div className="divide-y divide-gray-100">
                  {customerJobs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-400">No job cards found for this customer.</div>
                  ) : (
                    customerJobs.map((job) => (
                      <div key={job.id} className="p-4 hover:bg-gray-50 flex items-center justify-between text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-red-600">{job.jobNumber}</span>
                            <span className="font-bold text-gray-900">{job.vehicleReg}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 font-bold uppercase">
                              {job.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <div className="text-gray-600 mt-1">{job.customerComplaint}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">Date: {job.createdAt}</div>
                        </div>

                        <div className="text-right font-mono font-bold text-gray-900">
                          PKR {job.grandTotal.toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-gray-400 text-xs">Select a customer to inspect records</div>
          )}
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="font-bold text-gray-900 text-sm">Register New Customer</div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddCustomerSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Haji Muhammad Aslam"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mobile Phone (WhatsApp) *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300 1234567"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Street Address & City</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Customer Account Type</label>
                <select
                  value={customerType}
                  onChange={(e) => setCustomerType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                >
                  <option value="individual">Individual Customer</option>
                  <option value="corporate">Corporate Fleet Account</option>
                  <option value="insurance">Insurance Claim Account</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 bg-gray-100 text-gray-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-lg shadow-xs"
                >
                  Register Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
