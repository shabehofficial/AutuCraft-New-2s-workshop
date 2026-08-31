import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { BellRing, Calendar, Phone, CheckCircle2, Car, Send, Plus } from 'lucide-react';

export const ServiceReminders: React.FC = () => {
  const { reminders, updateReminderStatus, addReminder, customers, vehicles } = useDMS();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustId, setSelectedCustId] = useState(customers[0]?.id || '');
  const [serviceType, setServiceType] = useState<'oil_change' | 'brake_service' | 'wheel_alignment' | 'ac_service' | 'general_tuning'>('oil_change');
  const [dueMileage, setDueMileage] = useState(40000);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]);
  const [lastServiceDate, setLastServiceDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSendReminder = (id: string, phone: string, name: string, svc: string) => {
    updateReminderStatus(id, 'sent');
  };

  const handleCreateReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustId);
    const veh = vehicles.find((v) => v.customerId === selectedCustId);
    if (!cust || !veh) return;

    addReminder({
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      vehicleId: veh.id,
      vehicleReg: veh.registrationNumber,
      vehicleModel: `${veh.make} ${veh.model}`,
      serviceType,
      dueMileage,
      dueDate,
      lastServiceDate,
    });

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-bold uppercase">
              Automated Retention & Follow-Up
            </span>
            <span className="text-xs text-gray-500 font-semibold">Service Advisory</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Preventative Service & Oil Change Reminders
          </h1>
          <p className="text-xs text-gray-500">
            Track periodic mileage intervals and dispatch automated WhatsApp & SMS maintenance notifications.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Reminder</span>
        </button>
      </div>

      {/* Reminders Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-900 uppercase">Upcoming Service Schedule ({reminders.length})</h3>
        </div>

        <div className="divide-y divide-gray-100 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/80 text-gray-500 font-bold text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Customer & Phone</th>
                <th className="p-3.5">Vehicle</th>
                <th className="p-3.5">Scheduled Maintenance</th>
                <th className="p-3.5">Due Date & Mileage</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reminders.map((rem) => (
                <tr key={rem.id} className="hover:bg-gray-50">
                  <td className="p-3.5">
                    <div className="font-bold text-gray-900">{rem.customerName}</div>
                    <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{rem.customerPhone}</span>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="font-mono font-bold text-red-600">{rem.vehicleReg}</span>
                    <div className="text-[11px] text-gray-600">{rem.vehicleDetails}</div>
                  </td>
                  <td className="p-3.5 font-bold text-gray-800">{rem.serviceType}</td>
                  <td className="p-3.5">
                    <div className="text-gray-900 font-semibold">{rem.dueDate}</div>
                    <div className="text-[10px] text-gray-400 font-mono">@ {rem.dueMileage.toLocaleString()} KM</div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rem.status === 'sent'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rem.status === 'booked'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rem.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleSendReminder(rem.id, rem.customerPhone, rem.customerName, rem.serviceType)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send WhatsApp/SMS</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="font-bold text-gray-900 text-sm">Schedule Service Reminder</div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateReminderSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Customer</label>
                <select
                  value={selectedCustId}
                  onChange={(e) => setSelectedCustId(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Service Type *</label>
                <input
                  type="text"
                  required
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Due Mileage (KM)</label>
                  <input
                    type="number"
                    required
                    value={dueMileage}
                    onChange={(e) => setDueMileage(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                </div>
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
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
