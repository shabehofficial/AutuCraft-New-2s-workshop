import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { AutoCraftLogo } from '../common/AutoCraftLogo';
import { Printer, X, Download, FileText, CheckCircle2 } from 'lucide-react';

export const PrintDocumentsModal: React.FC = () => {
  const {
    isPrintModalOpen,
    setIsPrintModalOpen,
    printableDocType,
    setPrintableDocType,
    printableTargetJob,
    printableInvoice,
    jobCards,
    cashClosings,
  } = useDMS();

  const [selectedJobId, setSelectedJobId] = useState(printableTargetJob?.id || jobCards[0]?.id || '');

  if (!isPrintModalOpen) return null;

  const currentJob = printableTargetJob || jobCards.find((j) => j.id === selectedJobId) || jobCards[0];
  const latestClosing = cashClosings[0];

  const handlePrintClick = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-4 print:border-none print:shadow-none print:max-w-none print:m-0 print:rounded-none">
        {/* Modal Toolbar (Hidden on Print) */}
        <div className="px-6 py-3.5 bg-gray-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <select
              value={printableDocType}
              onChange={(e) => setPrintableDocType(e.target.value)}
              className="px-3 py-1.5 bg-gray-800 text-white font-bold text-xs rounded-lg border border-gray-700 focus:ring-0"
            >
              <option value="job_card">1. Official Workshop Job Card</option>
              <option value="inspection_sheet">2. Vehicle Intake Inspection Sheet</option>
              <option value="mechanical_sheet">3. Mechanical Job Order Sheet</option>
              <option value="bodyshop_sheet">4. Body & Paint Shop Sheet</option>
              <option value="estimate">5. Customer Cost Estimate</option>
              <option value="invoice">6. Official Tax / Commercial Invoice</option>
              <option value="gate_pass">7. Security Delivery Gate Pass</option>
              <option value="payment_receipt">8. Official Cash / Bank Receipt</option>
              <option value="qc_report">9. 25-Point QC Certificate</option>
              <option value="daily_cash_report">10. Daily Cash Closing Statement</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintClick}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document (Ctrl+P)</span>
            </button>
            <button
              onClick={() => setIsPrintModalOpen(false)}
              className="p-1 text-gray-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Area */}
        <div className="p-8 sm:p-12 overflow-y-auto max-h-[80vh] print:max-h-none print:p-0 print:overflow-visible text-gray-900 text-xs leading-normal">
          {/* Company Official Letterhead Header */}
          <div className="border-b-2 border-red-600 pb-4 mb-6 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <AutoCraftLogo size="md" />
              <div>
                <h1 className="text-xl font-black tracking-tight text-gray-950 uppercase">
                  AutoCraft Workshop
                </h1>
                <p className="text-[11px] font-semibold text-gray-600">
                  Automotive Dealership & Multi-Brand Diagnostic Center
                </p>
                <p className="text-[10px] text-gray-500">
                  G.T. Road, Near Chenab Gate, Gujranwala • Ph: 055-3850000 / 0300-1234567
                </p>
                <p className="text-[9px] text-gray-400 font-mono">NTN: 8943210-4 • STRN: 3277876123456</p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm font-black text-red-600 uppercase tracking-wider">
                {printableDocType.replace(/_/g, ' ')}
              </div>
              <div className="font-mono font-bold text-xs text-gray-900 mt-1">
                REF: {currentJob ? currentJob.jobNumber : 'DOC-2026-001'}
              </div>
              <div className="text-[10px] text-gray-500 font-mono">
                Date: {new Date().toISOString().split('T')[0]}
              </div>
            </div>
          </div>

          {/* DOCUMENT CONTENT SWITCHER */}
          {printableDocType === 'job_card' && currentJob && (
            <div className="space-y-6">
              {/* Vehicle & Customer Metadata Grid */}
              <div className="grid grid-cols-2 gap-4 border border-gray-300 rounded-xl p-4 bg-gray-50/50">
                <div>
                  <h3 className="font-bold text-[11px] text-gray-500 uppercase border-b border-gray-200 pb-1 mb-2">
                    Customer Information
                  </h3>
                  <div className="space-y-1">
                    <div><strong>Name:</strong> {currentJob.customerName}</div>
                    <div><strong>Phone:</strong> {currentJob.customerPhone}</div>
                    <div><strong>Job Card #:</strong> <span className="font-mono text-red-600 font-bold">{currentJob.jobNumber}</span></div>
                    <div><strong>Date In:</strong> {currentJob.createdAt}</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-[11px] text-gray-500 uppercase border-b border-gray-200 pb-1 mb-2">
                    Vehicle Specifications
                  </h3>
                  <div className="space-y-1">
                    <div><strong>Reg #:</strong> <span className="font-mono font-black text-gray-900">{currentJob.vehicleReg}</span></div>
                    <div><strong>Vehicle:</strong> {currentJob.vehicleDetails}</div>
                    <div><strong>Odometer In:</strong> {currentJob.mileageIn.toLocaleString()} KM | Fuel: {currentJob.fuelLevel}</div>
                    <div><strong>Category:</strong> {currentJob.vehicleCategory.replace(/_/g, ' ').toUpperCase()}</div>
                  </div>
                </div>
              </div>

              {/* Customer Complaint */}
              <div className="border border-gray-300 rounded-xl p-3 bg-white">
                <span className="font-bold text-gray-900 uppercase text-[10px] block mb-1">Customer Reported Complaints:</span>
                <p className="text-gray-700">{currentJob.customerComplaint}</p>
              </div>

              {/* Labour / Services Table */}
              <div>
                <h3 className="font-bold text-[11px] uppercase text-gray-900 mb-2">Prescribed Services & Labour Order</h3>
                <table className="w-full text-left border border-gray-300 rounded-lg overflow-hidden">
                  <thead className="bg-gray-100 text-[10px] uppercase font-bold text-gray-700 border-b border-gray-300">
                    <tr>
                      <th className="p-2 border-r border-gray-300">#</th>
                      <th className="p-2 border-r border-gray-300">Service Description</th>
                      <th className="p-2 border-r border-gray-300">Dept</th>
                      <th className="p-2 border-r border-gray-300">Assigned Technician</th>
                      <th className="p-2 text-right">Standard Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-300">
                    {currentJob.services.map((svc, idx) => (
                      <tr key={svc.id}>
                        <td className="p-2 border-r border-gray-300 font-mono">{idx + 1}</td>
                        <td className="p-2 border-r border-gray-300 font-bold">{svc.serviceName}</td>
                        <td className="p-2 border-r border-gray-300 uppercase">{svc.department}</td>
                        <td className="p-2 border-r border-gray-300">{svc.assignedTechnicianName || 'Bay Team'}</td>
                        <td className="p-2 text-right font-mono font-bold">PKR {svc.appliedRate.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Totals */}
              <div className="flex justify-end pt-2">
                <div className="w-64 space-y-1 text-right">
                  <div className="flex justify-between">
                    <span>Labour Total:</span>
                    <span className="font-mono font-bold">PKR {currentJob.labourTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Parts:</span>
                    <span className="font-mono font-bold">PKR {currentJob.partsTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t-2 border-gray-800 text-sm font-black">
                    <span>Estimated Total:</span>
                    <span className="font-mono text-red-600">PKR {currentJob.grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Terms & Signatures */}
              <div className="pt-8 border-t border-gray-200 grid grid-cols-3 gap-6 text-center text-[10px]">
                <div className="border-t border-gray-400 pt-1 font-semibold">
                  Customer Signature
                  <div className="text-[8px] text-gray-400">Agreed to terms & inspection</div>
                </div>
                <div className="border-t border-gray-400 pt-1 font-semibold">
                  Service Advisor Sign
                  <div className="text-[8px] text-gray-400">AutoCraft Reception</div>
                </div>
                <div className="border-t border-gray-400 pt-1 font-semibold">
                  Workshop Manager Sign
                  <div className="text-[8px] text-gray-400">Technical Authorization</div>
                </div>
              </div>
            </div>
          )}

          {/* DOCUMENT: INVOICE */}
          {printableDocType === 'invoice' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 border border-gray-300 rounded-xl p-4 bg-gray-50/50">
                <div>
                  <h3 className="font-bold text-[11px] text-gray-500 uppercase pb-1 mb-2">Billed To</h3>
                  <div className="space-y-1">
                    <div className="font-bold text-gray-950">{currentJob?.customerName}</div>
                    <div>Phone: {currentJob?.customerPhone}</div>
                    <div>Gujranwala, Punjab, Pakistan</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-[11px] text-gray-500 uppercase pb-1 mb-2">Invoice Summary</h3>
                  <div className="space-y-1">
                    <div>Invoice #: <span className="font-mono font-bold">INV-2026-089</span></div>
                    <div>Job Card #: <span className="font-mono font-bold text-red-600">{currentJob?.jobNumber}</span></div>
                    <div>Vehicle: <span className="font-mono font-bold">{currentJob?.vehicleReg}</span> ({currentJob?.vehicleDetails})</div>
                  </div>
                </div>
              </div>

              {/* Items Breakdown */}
              <table className="w-full text-left border border-gray-300">
                <thead className="bg-gray-100 text-[10px] uppercase font-bold text-gray-700 border-b border-gray-300">
                  <tr>
                    <th className="p-2 border-r border-gray-300">Item Description</th>
                    <th className="p-2 border-r border-gray-300">Type</th>
                    <th className="p-2 border-r border-gray-300 text-center">Qty</th>
                    <th className="p-2 border-r border-gray-300 text-right">Unit Rate</th>
                    <th className="p-2 text-right">Amount (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300">
                  {currentJob?.services.map((svc) => (
                    <tr key={svc.id}>
                      <td className="p-2 border-r border-gray-300 font-bold">{svc.serviceName}</td>
                      <td className="p-2 border-r border-gray-300 text-[10px] text-gray-600">Labour</td>
                      <td className="p-2 border-r border-gray-300 text-center font-mono">1</td>
                      <td className="p-2 border-r border-gray-300 text-right font-mono">PKR {svc.appliedRate.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono font-bold">PKR {svc.appliedRate.toLocaleString()}</td>
                    </tr>
                  ))}
                  {currentJob?.parts.map((p) => (
                    <tr key={p.id}>
                      <td className="p-2 border-r border-gray-300 font-bold">{p.partName} [{p.partNumber}]</td>
                      <td className="p-2 border-r border-gray-300 text-[10px] text-gray-600">Spare Part</td>
                      <td className="p-2 border-r border-gray-300 text-center font-mono">{p.quantity}</td>
                      <td className="p-2 border-r border-gray-300 text-right font-mono">PKR {p.unitPrice.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono font-bold">PKR {p.totalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Financial Calculation Box */}
              <div className="flex justify-end">
                <div className="w-72 space-y-1.5 text-right p-3 bg-gray-50 border border-gray-300 rounded-xl">
                  <div className="flex justify-between">
                    <span>Labour Subtotal:</span>
                    <span className="font-mono font-bold">PKR {currentJob?.labourTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Parts & Materials:</span>
                    <span className="font-mono font-bold">PKR {currentJob?.partsTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Advance Paid:</span>
                    <span className="font-mono font-bold">- PKR {currentJob?.advancePaid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t-2 border-gray-800 text-sm font-black">
                    <span>Grand Net Total:</span>
                    <span className="font-mono text-red-600">PKR {currentJob?.grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-gray-500 border-t border-gray-200 pt-4">
                Thank you for choosing AutoCraft Workshop Gujranwala. Warrantied repairs are covered for 30 days or 1,000 KM.
              </div>
            </div>
          )}

          {/* DOCUMENT: GATE PASS */}
          {printableDocType === 'gate_pass' && currentJob && (
            <div className="space-y-6">
              <div className="p-4 bg-red-50/50 border-2 border-red-600 rounded-xl text-center">
                <h2 className="text-base font-black text-red-700 uppercase tracking-widest">
                  OFFICIAL VEHICLE EXIT & DELIVERY GATE PASS
                </h2>
                <p className="text-[10px] text-gray-600 mt-0.5">
                  Valid only upon cashier stamp and security gate verification
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border border-gray-300 rounded-xl p-4">
                <div className="space-y-1.5">
                  <div><strong>Gate Pass #:</strong> <span className="font-mono font-bold text-red-600">GP-2026-9041</span></div>
                  <div><strong>Job Card #:</strong> <span className="font-mono font-bold">{currentJob.jobNumber}</span></div>
                  <div><strong>Vehicle Reg #:</strong> <span className="font-mono font-black text-base text-gray-900">{currentJob.vehicleReg}</span></div>
                  <div><strong>Make & Model:</strong> {currentJob.vehicleDetails}</div>
                </div>

                <div className="space-y-1.5">
                  <div><strong>Driver / Receiver:</strong> {currentJob.customerName}</div>
                  <div><strong>Contact Phone:</strong> {currentJob.customerPhone}</div>
                  <div><strong>Security Status:</strong> <span className="font-bold text-emerald-700">PAID & CLEARED</span></div>
                  <div><strong>Exit Time:</strong> {new Date().toLocaleTimeString()}</div>
                </div>
              </div>

              <div className="pt-12 grid grid-cols-3 gap-6 text-center text-[10px]">
                <div className="border-t border-gray-400 pt-1 font-bold">
                  Cashier / Accounts Officer
                </div>
                <div className="border-t border-gray-400 pt-1 font-bold">
                  Security Guard at Gate
                </div>
                <div className="border-t border-gray-400 pt-1 font-bold">
                  Customer Signature
                </div>
              </div>
            </div>
          )}

          {/* DOCUMENT: DAILY CASH REPORT */}
          {printableDocType === 'daily_cash_report' && latestClosing && (
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 border border-gray-300 rounded-xl space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Closing Date: {latestClosing.closingDate}</span>
                  <span>Cashier: {latestClosing.cashierName}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 border border-gray-300 rounded-xl">
                  <div className="text-gray-500 font-semibold text-[10px]">Expected Cash in Drawer</div>
                  <div className="text-base font-black font-mono mt-1">PKR {latestClosing.expectedCashInDrawer.toLocaleString()}</div>
                </div>
                <div className="p-3 border border-gray-300 rounded-xl">
                  <div className="text-gray-500 font-semibold text-[10px]">Physical Cash Counted</div>
                  <div className="text-base font-black font-mono text-emerald-700 mt-1">PKR {latestClosing.actualCashCounted.toLocaleString()}</div>
                </div>
                <div className="p-3 border border-gray-300 rounded-xl">
                  <div className="text-gray-500 font-semibold text-[10px]">Variance / Difference</div>
                  <div className="text-base font-black font-mono text-red-600 mt-1">PKR {latestClosing.variance.toLocaleString()}</div>
                </div>
              </div>

              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-[10px]">
                <div className="border-t border-gray-400 pt-1 font-bold">Cashier Signature</div>
                <div className="border-t border-gray-400 pt-1 font-bold">Auditor / Owner Approval</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
