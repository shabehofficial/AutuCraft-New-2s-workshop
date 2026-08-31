import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard, Invoice, PaymentMethod } from '../../types';
import {
  DollarSign,
  Receipt,
  FileText,
  CreditCard,
  Building,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Printer,
  PlusCircle,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Calculator,
} from 'lucide-react';

interface CashierFinanceDashboardProps {
  onSelectJob: (job: JobCard) => void;
}

export const CashierFinanceDashboard: React.FC<CashierFinanceDashboardProps> = ({
  onSelectJob,
}) => {
  const {
    jobCards,
    invoices,
    payments,
    cashClosings,
    expenses,
    currentUser,
    generateInvoice,
    recordPayment,
    submitDailyCashClosing,
    addExpense,
    setSelectedView,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableInvoice,
    setPrintableReceipt,
  } = useDMS();

  // Tab state
  const [activeTab, setActiveTab] = useState<'invoices' | 'payments' | 'cash_closing' | 'expenses'>('invoices');

  // New Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState<JobCard | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Daily Cash Closing Form State
  const [actualClosingCash, setActualClosingCash] = useState<string>('');
  const [closingDiscrepancyReason, setClosingDiscrepancyReason] = useState<string>('');
  const [closingNotes, setClosingNotes] = useState<string>('');
  const [closingSuccessMsg, setClosingSuccessMsg] = useState<string>('');

  // Expense Form State
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expCategory, setExpCategory] = useState<any>('workshop_supplies');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');

  // Jobs ready for billing (QC passed)
  const readyForBillingJobs = jobCards.filter(
    (j) => (j.status === 'ready_for_billing' || j.status === 'work_completed') && !invoices.some((i) => i.jobCardId === j.id)
  );

  const pendingPaymentJobs = jobCards.filter((j) => j.status === 'payment_pending' || j.balanceDue > 0);

  // Financial Metrics
  const totalBilled = invoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = invoices.reduce((sum, i) => sum + i.balance, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Cash on Hand calculation today
  const todaysPayments = payments.filter((p) => p.date.includes('2026-08-31') || p.date.includes(new Date().toISOString().split('T')[0]));
  const todayCashReceived = todaysPayments.filter((p) => p.paymentMethod === 'cash').reduce((sum, p) => sum + p.amount, 0);
  const todayBankReceived = todaysPayments.filter((p) => p.paymentMethod === 'bank_transfer').reduce((sum, p) => sum + p.amount, 0);
  const todayCardReceived = todaysPayments.filter((p) => p.paymentMethod === 'credit_debit_card').reduce((sum, p) => sum + p.amount, 0);

  const openingCash = 25000;
  const expectedClosingCash = openingCash + todayCashReceived - totalExpenses;

  const handleGenerateInvoice = (job: JobCard) => {
    const inv = generateInvoice(job.id);
    setPrintableInvoice(inv);
    setPrintableDocType('invoice');
    setIsPrintModalOpen(true);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPaymentModal || paymentAmount <= 0) return;

    const receipt = recordPayment({
      jobCardId: showPaymentModal.id,
      amount: paymentAmount,
      paymentMethod,
      referenceNumber: paymentRef,
      notes: paymentNotes,
    });

    setPrintableReceipt(receipt);
    setPrintableDocType('payment_receipt');
    setIsPrintModalOpen(true);
    setShowPaymentModal(null);
    setPaymentAmount(0);
    setPaymentRef('');
    setPaymentNotes('');
  };

  const handleCashClosingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const actualVal = Number(actualClosingCash);
    if (isNaN(actualVal)) return;

    submitDailyCashClosing(actualVal, closingDiscrepancyReason, closingNotes);
    setClosingSuccessMsg('Daily cash closing record submitted successfully.');
    setTimeout(() => setClosingSuccessMsg(''), 5000);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc || !expAmount) return;

    addExpense({
      date: new Date().toISOString().split('T')[0],
      category: expCategory,
      description: expDesc,
      amount: Number(expAmount),
    });

    setShowExpenseModal(false);
    setExpDesc('');
    setExpAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-red-600 text-white rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
                Cashier & Finance Department
              </span>
              <span className="text-xs text-gray-500 font-semibold">Finance Officer: {currentUser.name}</span>
            </div>
            <h1 className="text-xl font-black text-gray-900 mt-1">
              Billing, Cashiering & Daily Cash Closing Station
            </h1>
            <p className="text-xs text-gray-500">
              Manage invoices, collect cash/bank payments, issue official receipts and reconcile closing registers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExpenseModal(true)}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            + Record Expense
          </button>
        </div>
      </div>

      {/* Primary Financial Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Total Billed Invoices</div>
          <div className="text-xl font-black text-gray-900 mt-1">PKR {totalBilled.toLocaleString()}</div>
          <div className="text-[11px] text-gray-400">{invoices.length} invoices generated</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Total Collections</div>
          <div className="text-xl font-black text-emerald-700 mt-1">PKR {totalCollected.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Cash: PKR {todayCashReceived.toLocaleString()}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Outstanding Receivables</div>
          <div className="text-xl font-black text-red-600 mt-1">PKR {totalOutstanding.toLocaleString()}</div>
          <div className="text-[11px] text-red-500 font-semibold">Payment balance due</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Workshop Expenses Paid</div>
          <div className="text-xl font-black text-gray-700 mt-1">PKR {totalExpenses.toLocaleString()}</div>
          <div className="text-[11px] text-gray-400">{expenses.length} expense vouchers</div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-gray-200 bg-white px-4 rounded-t-2xl">
        {[
          { id: 'invoices', label: 'Invoices & Billing', count: readyForBillingJobs.length },
          { id: 'payments', label: 'Payment Receipts', count: payments.length },
          { id: 'cash_closing', label: 'Daily Cash Closing Register' },
          { id: 'expenses', label: 'Workshop Expenses', count: expenses.length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3.5 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors flex items-center gap-2 ${
              activeTab === tab.id
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-100 text-red-700 font-bold">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab 1: Invoices & Ready For Billing */}
      {activeTab === 'invoices' && (
        <div className="space-y-6">
          {/* Ready for Billing Section */}
          {readyForBillingJobs.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Vehicles Passed QC — Ready for Invoice Generation ({readyForBillingJobs.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {readyForBillingJobs.map((job) => (
                  <div key={job.id} className="p-3.5 bg-white border border-amber-200 rounded-xl text-xs flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-red-600">{job.vehicleReg}</span>
                        <span className="font-bold text-gray-900">{job.jobNumber}</span>
                      </div>
                      <div className="text-gray-600 mt-0.5">{job.customerName} • {job.vehicleDetails}</div>
                      <div className="text-[11px] font-bold text-gray-900 mt-1">
                        Est Total: PKR {job.grandTotal.toLocaleString()} (Adv: PKR {job.advancePaid.toLocaleString()})
                      </div>
                    </div>

                    <button
                      onClick={() => handleGenerateInvoice(job)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs shadow-2xs cursor-pointer"
                    >
                      Generate Invoice
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Invoices Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xs font-bold text-gray-900 uppercase">Generated Invoices ({invoices.length})</h3>
            </div>

            <div className="divide-y divide-gray-100 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 text-gray-500 font-bold text-[10px] uppercase">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Job Card #</th>
                    <th className="p-3">Customer & Vehicle</th>
                    <th className="p-3">Labour</th>
                    <th className="p-3">Parts</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Paid / Bal</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono font-bold text-red-600">{inv.invoiceNumber}</td>
                      <td className="p-3 font-mono font-semibold text-gray-800">{inv.jobNumber}</td>
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{inv.customerName}</div>
                        <div className="text-[10px] text-gray-500">{inv.vehicleReg}</div>
                      </td>
                      <td className="p-3 text-gray-700 font-mono">PKR {inv.labourTotal.toLocaleString()}</td>
                      <td className="p-3 text-gray-700 font-mono">PKR {inv.partsTotal.toLocaleString()}</td>
                      <td className="p-3 font-bold text-gray-900 font-mono">PKR {inv.grandTotal.toLocaleString()}</td>
                      <td className="p-3 font-mono">
                        <div className="text-emerald-700 font-bold">Paid: {inv.paidAmount.toLocaleString()}</div>
                        {inv.balance > 0 && <div className="text-red-600 font-bold">Due: {inv.balance.toLocaleString()}</div>}
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            inv.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'partial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        <button
                          onClick={() => {
                            setPrintableInvoice(inv);
                            setPrintableDocType('invoice');
                            setIsPrintModalOpen(true);
                          }}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-[11px] cursor-pointer"
                        >
                          Print
                        </button>
                        {inv.balance > 0 && (
                          <button
                            onClick={() => {
                              const matchingJob = jobCards.find((j) => j.id === inv.jobCardId);
                              if (matchingJob) {
                                setShowPaymentModal(matchingJob);
                                setPaymentAmount(inv.balance);
                              }
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[11px] cursor-pointer shadow-2xs"
                          >
                            Receive Cash
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Payment Receipts */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-900 uppercase">Payment Receipts Registry ({payments.length})</h3>
          </div>

          <div className="divide-y divide-gray-100 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/80 text-gray-500 font-bold text-[10px] uppercase">
                <tr>
                  <th className="p-3">Receipt #</th>
                  <th className="p-3">Date & Time</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Job / Invoice</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Received By</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-bold text-purple-700">{p.receiptNumber}</td>
                    <td className="p-3 text-gray-600">{p.date}</td>
                    <td className="p-3 font-bold text-gray-900">{p.customerName}</td>
                    <td className="p-3 font-mono text-gray-600">{p.invoiceNumber}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 text-[10px] font-bold uppercase">
                        {p.paymentMethod.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-emerald-700 font-mono">
                      PKR {p.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-gray-600">{p.receivedByName}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setPrintableReceipt(p);
                          setPrintableDocType('payment_receipt');
                          setIsPrintModalOpen(true);
                        }}
                        className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-[11px] cursor-pointer"
                      >
                        Print Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Daily Cash Closing Register */}
      {activeTab === 'cash_closing' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Closing Form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
              <Calculator className="w-5 h-5" />
              <span>Daily Cash Closing Form</span>
            </div>

            {closingSuccessMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold">
                {closingSuccessMsg}
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-200/70 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Opening Cash in Register:</span>
                <span className="font-mono font-bold text-gray-900">PKR {openingCash.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">(+) Today's Cash Collected:</span>
                <span className="font-mono font-bold text-emerald-700">PKR {todayCashReceived.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">(-) Workshop Expenses Paid:</span>
                <span className="font-mono font-bold text-red-600">PKR {totalExpenses.toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-sm">
                <span className="text-gray-900">Expected Closing Cash:</span>
                <span className="font-mono text-red-600">PKR {expectedClosingCash.toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleCashClosingSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Actual Physical Cash Counted in Hand (PKR) *
                </label>
                <input
                  type="number"
                  required
                  value={actualClosingCash}
                  onChange={(e) => setActualClosingCash(e.target.value)}
                  placeholder="Enter physical cash amount..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {actualClosingCash && Number(actualClosingCash) !== expectedClosingCash && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-900 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-red-700">
                    <AlertTriangle className="w-4 h-4" />
                    Cash Discrepancy Detected: PKR {(Number(actualClosingCash) - expectedClosingCash).toLocaleString()}
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Explanation for Discrepancy (Mandatory for Audit):</label>
                    <input
                      type="text"
                      required
                      value={closingDiscrepancyReason}
                      onChange={(e) => setClosingDiscrepancyReason(e.target.value)}
                      placeholder="e.g. Petty cash difference or pending client change"
                      className="w-full px-2.5 py-1.5 bg-white border border-red-300 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Closing Notes</label>
                <textarea
                  rows={2}
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  placeholder="Daily cash closing notes for Owner review..."
                  className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
              >
                Submit Daily Closing to Owner
              </button>
            </form>
          </div>

          {/* Historical Cash Closings (Right 2 Cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <h3 className="text-xs font-bold text-gray-900 uppercase">Cash Closing Records History</h3>
            </div>

            <div className="divide-y divide-gray-100 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 text-gray-500 font-bold text-[10px] uppercase">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Cashier</th>
                    <th className="p-3">Expected Cash</th>
                    <th className="p-3">Actual Cash</th>
                    <th className="p-3">Difference</th>
                    <th className="p-3">Owner Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cashClosings.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-3 font-bold text-gray-900">{c.date}</td>
                      <td className="p-3 text-gray-600">{c.cashierName}</td>
                      <td className="p-3 font-mono">PKR {c.expectedClosingCash.toLocaleString()}</td>
                      <td className="p-3 font-mono font-bold">PKR {c.actualClosingCash.toLocaleString()}</td>
                      <td className="p-3 font-mono font-bold">
                        {c.difference === 0 ? (
                          <span className="text-emerald-600">PKR 0</span>
                        ) : (
                          <span className="text-red-600">PKR {c.difference.toLocaleString()}</span>
                        )}
                      </td>
                      <td className="p-3">
                        {c.verifiedByOwner ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Verified by Owner
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Pending Owner Sign-Off
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Workshop Expenses */}
      {activeTab === 'expenses' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-900 uppercase">Workshop Expense Log</h3>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg"
            >
              + Record Expense
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            {expenses.map((exp) => (
              <div key={exp.id} className="p-3.5 hover:bg-gray-50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-gray-900">{exp.description}</div>
                  <div className="text-[11px] text-gray-500">
                    Category: {exp.category.replace(/_/g, ' ')} • Paid by: {exp.paidByName}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-red-600">PKR {exp.amount.toLocaleString()}</div>
                  <div className="text-[10px] text-gray-400">{exp.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Receive Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
                <Receipt className="w-5 h-5 text-red-600" />
                <span>Receive Payment & Generate Receipt</span>
              </div>
              <button
                onClick={() => setShowPaymentModal(null)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-1">
              <div className="flex justify-between font-bold text-gray-900">
                <span>{showPaymentModal.vehicleReg} ({showPaymentModal.jobNumber})</span>
                <span>{showPaymentModal.customerName}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total Work Done:</span>
                <span>PKR {showPaymentModal.grandTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-red-600 font-bold">
                <span>Outstanding Due:</span>
                <span>PKR {showPaymentModal.balanceDue.toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Amount to Receive (PKR) *</label>
                <input
                  type="number"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Payment Method *</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-semibold"
                >
                  <option value="cash">Cash in Hand</option>
                  <option value="bank_transfer">Bank Transfer (Online/Raast/Meezan)</option>
                  <option value="credit_debit_card">Credit / Debit Card Machine (POS)</option>
                  <option value="easypaisa_jazzcash">JazzCash / EasyPaisa Mobile Wallet</option>
                  <option value="cheque">Bank Cheque</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Transaction Ref / Slip #</label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. Raast Ref, Check # or POS Auth code"
                  className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(null)}
                  className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs"
                >
                  Confirm & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="font-bold text-gray-900 text-sm">Record Workshop Expense</div>
              <button
                onClick={() => setShowExpenseModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddExpenseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                >
                  <option value="workshop_supplies">Workshop Supplies (Solvents, grease, rags)</option>
                  <option value="staff_tea_meal">Staff Tea & Refreshments</option>
                  <option value="utilities">Electricity & Generator Fuel</option>
                  <option value="tool_maintenance">Tool & Compressor Maintenance</option>
                  <option value="miscellaneous">Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Expense Description *</label>
                <input
                  type="text"
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="e.g. 2 cans degreaser spray for AC bay"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Amount (PKR) *</label>
                <input
                  type="number"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="Amount in PKR..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg"
                >
                  Record Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
