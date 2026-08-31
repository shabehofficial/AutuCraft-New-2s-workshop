import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { Shield, Car, CheckCircle2, Clock, Camera, Plus, Search, FileText } from 'lucide-react';
import { JobCard } from '../../types';

interface GuardDashboardProps {
  onSelectJob: (job: JobCard) => void;
}

export const GuardDashboard: React.FC<GuardDashboardProps> = ({ onSelectJob }) => {
  const {
    jobCards,
    vehicles,
    customers,
    currentUser,
    logAudit,
    createJobCard,
    updateJobCardStatus,
  } = useDMS();

  const [regSearch, setRegSearch] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelLevel, setFuelLevel] = useState<'E' | '1/4' | '1/2' | '3/4' | 'F'>('1/2');
  const [securityRemarks, setSecurityRemarks] = useState('Spare wheel, original toolkit & floor mats checked and verified.');
  const [selectedDept, setSelectedDept] = useState<'mechanical' | 'bodyshop' | 'both'>('mechanical');
  const [complaintSummary, setComplaintSummary] = useState('');
  const [arrivalSuccessMsg, setArrivalSuccessMsg] = useState('');

  // Gate queue: Arrived or active inside
  const arrivedToday = jobCards.filter((j) => j.status === 'vehicle_arrived' || j.status === 'reception_inspection');
  const vehiclesInside = jobCards.filter((j) => j.status !== 'vehicle_delivered' && j.status !== 'cancelled');
  const deliveredToday = jobCards.filter((j) => j.status === 'vehicle_delivered');

  // Existing vehicle match
  const matchedVehicle = regSearch.trim()
    ? vehicles.find((v) => v.registrationNumber.toLowerCase().replace(/\s+/g, '') === regSearch.toLowerCase().replace(/\s+/g, ''))
    : null;

  const matchedCustomer = matchedVehicle ? customers.find((c) => c.id === matchedVehicle.customerId) : null;

  const handleQuickArrival = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regSearch) return;

    let targetCustomerId = matchedCustomer?.id;
    let targetVehicleId = matchedVehicle?.id;

    // If customer / vehicle doesn't exist yet, we can create or route to reception
    const customerName = matchedCustomer?.name || driverName || 'Walk-in Customer';
    const customerPhone = matchedCustomer?.phone || driverPhone || '+92 300 0000000';

    try {
      const newJob = createJobCard({
        customerId: targetCustomerId || customers[0].id,
        vehicleId: targetVehicleId || vehicles[0].id,
        mileageIn: Number(mileage) || matchedVehicle?.currentMileage || 10000,
        fuelLevel,
        customerComplaint: complaintSummary || 'Vehicle arrived at gate. Pending reception inspection.',
        department: selectedDept,
        priority: 'normal',
        expectedDeliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        selectedServices: [],
        securityRemarks,
      });

      // Update status to vehicle_arrived
      updateJobCardStatus(newJob.id, 'vehicle_arrived', 'Security entry logged at main gate by Guard');

      setArrivalSuccessMsg(`Vehicle ${regSearch.toUpperCase()} arrival recorded! Job Card ${newJob.jobNumber} dispatched to Reception.`);
      setRegSearch('');
      setDriverName('');
      setDriverPhone('');
      setMileage('');
      setComplaintSummary('');

      setTimeout(() => setArrivalSuccessMsg(''), 6000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-slate-800 text-white rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-slate-100 text-slate-800 rounded-full text-xs font-bold uppercase">
                Main Gate Security & Arrival Module
              </span>
              <span className="text-xs text-gray-500 font-semibold">Guard on Duty: {currentUser.name}</span>
            </div>
            <h1 className="text-xl font-black text-gray-900 mt-1">Vehicle Gate Entry & Arrival Station</h1>
            <p className="text-xs text-gray-500">
              Log incoming vehicles, capture mileage, driver details & security remarks, and notify Reception.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center">
            <div className="text-[10px] text-gray-500 font-bold uppercase">Vehicles Inside</div>
            <div className="text-base font-black text-gray-900">{vehiclesInside.length}</div>
          </div>
          <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
            <div className="text-[10px] text-emerald-700 font-bold uppercase">Delivered Today</div>
            <div className="text-base font-black text-emerald-700">{deliveredToday.length}</div>
          </div>
        </div>
      </div>

      {arrivalSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{arrivalSuccessMsg}</span>
        </div>
      )}

      {/* Main Grid: Gate Entry Form (Left) & Active Gate Queue (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gate Entry Form */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Car className="w-4 h-4 text-red-600" />
            <span>Vehicle Arrival Intake</span>
          </h2>

          <form onSubmit={handleQuickArrival} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Vehicle Registration # *
              </label>
              <input
                type="text"
                required
                value={regSearch}
                onChange={(e) => setRegSearch(e.target.value.toUpperCase())}
                placeholder="e.g. GAZ-23-8899, LEE-21-3401"
                className="w-full px-3 py-2 text-sm font-mono font-bold bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 uppercase"
              />
              {matchedVehicle && (
                <div className="mt-1.5 p-2 bg-emerald-50 border border-emerald-200 rounded-md text-[11px] text-emerald-800">
                  <strong>Recognized Vehicle:</strong> {matchedVehicle.make} {matchedVehicle.model} ({matchedVehicle.variant}) • Customer: {matchedCustomer?.name}
                </div>
              )}
            </div>

            {!matchedVehicle && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Driver/Customer Name</label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="e.g. Zeeshan"
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    placeholder="0300 1234567"
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Odometer Mileage (KM)</label>
                <input
                  type="number"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder={matchedVehicle ? String(matchedVehicle.currentMileage) : '35000'}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Fuel Gauge Level</label>
                <select
                  value={fuelLevel}
                  onChange={(e) => setFuelLevel(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="E">Empty (E)</option>
                  <option value="1/4">1/4 Tank</option>
                  <option value="1/2">1/2 Tank</option>
                  <option value="3/4">3/4 Tank</option>
                  <option value="F">Full Tank (F)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Intended Department</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="mechanical">Mechanical (Engine / Tuning / Suspension / AC)</option>
                <option value="bodyshop">Body Shop (Denting / Paint / Wash / Detailing)</option>
                <option value="both">Both Mechanical & Body Shop</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Initial Customer Reason/Complaint</label>
              <input
                type="text"
                value={complaintSummary}
                onChange={(e) => setComplaintSummary(e.target.value)}
                placeholder="e.g. Periodic service, brake noise, or bumper paint"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Security & Belongings Remarks</label>
              <textarea
                rows={2}
                value={securityRemarks}
                onChange={(e) => setSecurityRemarks(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Record Arrival & Notify Reception</span>
            </button>
          </form>
        </div>

        {/* Gate Activity & Gate Pass Verification (Right 2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Inside Workshop */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-700" />
                <h3 className="text-xs font-bold text-gray-900 uppercase">Vehicles In Gate Log ({vehiclesInside.length})</h3>
              </div>
              <span className="text-[11px] text-gray-500">Live Workshop Manifest</span>
            </div>

            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {vehiclesInside.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">No vehicles logged inside.</div>
              ) : (
                vehiclesInside.map((job) => (
                  <div
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    className="p-3.5 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-red-600">{job.vehicleReg}</span>
                        <span className="font-bold text-gray-900">{job.jobNumber}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          Fuel: {job.fuelLevel}
                        </span>
                      </div>
                      <div className="text-gray-600 mt-0.5">
                        {job.vehicleDetails} • <span className="text-gray-500">{job.customerName}</span>
                      </div>
                      {job.securityRemarks && (
                        <div className="text-[11px] text-gray-400 mt-0.5 italic">
                          Security note: {job.securityRemarks}
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                        {job.status.replace(/_/g, ' ')}
                      </span>
                      <div className="text-[10px] text-gray-400 mt-1">In: {job.createdAt}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Security Gate Rules Notice */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-red-600" />
              AutoCraft Security Protocols
            </h4>
            <p className="text-[11px] leading-relaxed">
              1. Never allow a vehicle to exit without verified <strong>Delivery Gate Pass & Paid Receipt</strong> from Cashier.
            </p>
            <p className="text-[11px] leading-relaxed">
              2. Inspect vehicle boot for customer spare tire and toolkits upon entry.
            </p>
            <p className="text-[11px] leading-relaxed">
              3. Security guards cannot modify rates, assign jobs, or receive customer cash.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
