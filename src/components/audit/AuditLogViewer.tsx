import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { History, Search, ShieldCheck, Filter } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const { auditLogs } = useDMS();
  const [search, setSearch] = useState('');

  const filteredLogs = auditLogs.filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.userName.toLowerCase().includes(q) ||
      log.module.toLowerCase().includes(q) ||
      log.recordIdentifier.toLowerCase().includes(q) ||
      (log.oldValue && log.oldValue.toLowerCase().includes(q)) ||
      (log.newValue && log.newValue.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-slate-100 text-slate-800 rounded-full text-xs font-bold uppercase">
              System Governance & Security Logs
            </span>
            <span className="text-xs text-gray-500 font-semibold">Immutable Audit Trail</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Enterprise Audit Trail & Forensic Activity Log
          </h1>
          <p className="text-xs text-gray-500">
            Chronological forensic record of all rate modifications, payment collections, status advancements, and inventory issuances.
          </p>
        </div>

        <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center">
          <span className="text-[10px] text-gray-500 font-bold uppercase">Logged Events</span>
          <div className="text-lg font-black text-gray-900">{auditLogs.length}</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, user, module, record ID, or change..."
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500 text-xs"
          />
        </div>

        <div className="text-gray-500 text-[11px]">
          Showing <strong>{filteredLogs.length}</strong> audit records
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Module & Action</th>
                <th className="p-3.5">User & Role</th>
                <th className="p-3.5">Record Target</th>
                <th className="p-3.5">Audit Changes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 text-[11px]">
                  <td className="p-3.5 text-gray-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                      {log.module} • {log.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-sans">
                    <div className="font-bold text-gray-900">{log.userName}</div>
                    <div className="text-[10px] text-gray-500 uppercase">{log.userRole.replace(/_/g, ' ')}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-red-600">{log.recordIdentifier}</span>
                    <div className="text-[10px] text-gray-500">{log.recordId}</div>
                  </td>
                  <td className="p-3.5 font-sans text-gray-700 font-medium leading-relaxed">
                    {log.oldValue && (
                      <span className="text-gray-400 line-through mr-2">{log.oldValue}</span>
                    )}
                    <span className="text-gray-900 font-semibold">{log.newValue || log.action}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
