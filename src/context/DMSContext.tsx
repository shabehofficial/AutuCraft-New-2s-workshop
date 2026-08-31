/**
 * AutoCraft Workshop DMS — State Management Engine
 * Near Allama Iqbal Hospital, Attawa GT Road, Gujranwala
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Customer,
  Vehicle,
  RateItem,
  JobCard,
  JobCardStatus,
  JobServiceItem,
  JobPartItem,
  Part,
  Invoice,
  PaymentReceipt,
  PaymentMethod,
  DailyCashClosing,
  ExpenseRecord,
  ApprovalRequest,
  ServiceReminder,
  AuditLog,
  NotificationItem,
  QCInspection,
  VehicleCategory,
  JobPriority,
  DamageMarker,
} from '../types';
import {
  INITIAL_USERS,
  MASTER_RATE_LIST,
  INITIAL_CUSTOMERS,
  INITIAL_VEHICLES,
  INITIAL_PARTS,
  INITIAL_JOB_CARDS,
  INITIAL_INVOICES,
  INITIAL_PAYMENTS,
  INITIAL_CASH_CLOSINGS,
  INITIAL_APPROVALS,
  INITIAL_REMINDERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
} from '../data/initialData';

interface DMSContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;

  // Customers & Vehicles
  customers: Customer[];
  vehicles: Vehicle[];
  addCustomer: (customer: Omit<Customer, 'id' | 'totalVisits' | 'totalSpent' | 'outstandingBalance' | 'createdDate'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'totalVisits'>) => Vehicle;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  getVehicleHistory: (vehicleId: string) => { vehicle: Vehicle | undefined; customer: Customer | undefined; jobs: JobCard[] };

  // Job Cards
  jobCards: JobCard[];
  activeJobCard: JobCard | null;
  setActiveJobCard: (job: JobCard | null) => void;
  createJobCard: (data: {
    customerId: string;
    vehicleId: string;
    mileageIn: number;
    fuelLevel: 'E' | '1/4' | '1/2' | '3/4' | 'F';
    customerComplaint: string;
    department: 'mechanical' | 'bodyshop' | 'both';
    priority: JobPriority;
    expectedDeliveryDate: string;
    selectedServices: { rateId: string; customRate?: number }[];
    damageMarkers?: DamageMarker[];
    securityRemarks?: string;
  }) => JobCard;
  updateJobCardStatus: (jobId: string, newStatus: JobCardStatus, remarks?: string) => { success: boolean; message: string };
  assignTechnicianToService: (jobId: string, serviceItemId: string, techId: string) => void;
  updateServiceStatus: (jobId: string, serviceItemId: string, status: 'pending' | 'in_progress' | 'completed' | 'paused', notes?: string) => void;
  requestAdditionalWork: (jobId: string, rateId: string, reason: string) => void;
  approveAdditionalWork: (jobId: string, serviceItemId: string) => void;
  addPartToJob: (jobId: string, partId: string, quantity: number) => { success: boolean; message: string };
  cancelJobCard: (jobId: string, reason: string) => void;
  submitQCInspection: (jobId: string, inspection: Omit<QCInspection, 'id' | 'inspectedAt'>) => void;
  deliverVehicle: (jobId: string, data: { receivedBy: string; remarks?: string; mileageOut?: number }) => { success: boolean; message: string };

  // Master Rate List
  rateList: RateItem[];
  getRatesForCategory: (rateId: string, category: VehicleCategory) => { actual: number; least: number };
  updateRateItem: (id: string, updates: Partial<RateItem>) => void;
  addRateItem: (item: Omit<RateItem, 'id' | 'code'>) => void;

  // Inventory & Parts
  parts: Part[];
  addPart: (part: Omit<Part, 'id'>) => void;
  updatePartStock: (partId: string, delta: number, reason: string) => void;

  // Billing & Finance
  invoices: Invoice[];
  payments: PaymentReceipt[];
  cashClosings: DailyCashClosing[];
  expenses: ExpenseRecord[];
  generateInvoice: (jobId: string, discount?: number, taxRate?: number, notes?: string) => Invoice;
  recordPayment: (data: {
    invoiceId?: string;
    jobCardId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    referenceNumber?: string;
    isAdvance?: boolean;
    notes?: string;
  }) => PaymentReceipt;
  submitDailyCashClosing: (actualCash: number, discrepancyReason?: string, notes?: string) => DailyCashClosing;
  verifyCashClosing: (closingId: string) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id' | 'paidBy' | 'paidByName'>) => void;

  // Approvals
  approvals: ApprovalRequest[];
  createApprovalRequest: (type: ApprovalRequest['type'], jobId: string, reason: string, origVal?: number, reqVal?: number) => void;
  handleApproval: (requestId: string, status: 'approved' | 'rejected', remarks?: string) => void;

  // Service Reminders
  reminders: ServiceReminder[];
  addReminder: (reminder: Omit<ServiceReminder, 'id' | 'status'>) => void;
  updateReminderStatus: (id: string, status: ServiceReminder['status']) => void;

  // Audit Logs & Notifications
  auditLogs: AuditLog[];
  logAudit: (action: string, module: string, recordId: string, recordIdentifier: string, oldValue?: string, newValue?: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  // Utility / KPI calculations
  selectedView: string;
  setSelectedView: (view: string) => void;
  isPrintModalOpen: boolean;
  setIsPrintModalOpen: (open: boolean) => void;
  printableDocType: string;
  setPrintableDocType: (type: string) => void;
  printableTargetJob: JobCard | null;
  setPrintableTargetJob: (job: JobCard | null) => void;
  printableInvoice: Invoice | null;
  setPrintableInvoice: (inv: Invoice | null) => void;
  printableReceipt: PaymentReceipt | null;
  setPrintableReceipt: (rcp: PaymentReceipt | null) => void;
}

const DMSContext = createContext<DMSContextType | undefined>(undefined);

const STORAGE_KEY = 'autocraft_dms_state_v1';

export const DMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial or persisted state
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => users[0]);

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [rateList, setRateList] = useState<RateItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_rates');
    return saved ? JSON.parse(saved) : MASTER_RATE_LIST;
  });

  const [parts, setParts] = useState<Part[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_parts');
    return saved ? JSON.parse(saved) : INITIAL_PARTS;
  });

  const [jobCards, setJobCards] = useState<JobCard[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_jobs');
    return saved ? JSON.parse(saved) : INITIAL_JOB_CARDS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });

  const [payments, setPayments] = useState<PaymentReceipt[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [cashClosings, setCashClosings] = useState<DailyCashClosing[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_cash_closings');
    return saved ? JSON.parse(saved) : INITIAL_CASH_CLOSINGS;
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_expenses');
    return saved ? JSON.parse(saved) : [
      {
        id: 'exp_01',
        date: '2026-08-31',
        category: 'workshop_supplies',
        description: 'Cotton waste and brake cleaner sprays for technician bays',
        amount: 3200,
        paidBy: 'usr_finance_01',
        paidByName: 'Farhan Qureshi',
      },
      {
        id: 'exp_02',
        date: '2026-08-31',
        category: 'staff_tea_meal',
        description: 'Morning tea & refreshments for technicians and staff',
        amount: 1400,
        paidBy: 'usr_finance_01',
        paidByName: 'Farhan Qureshi',
      },
    ];
  });

  const [approvals, setApprovals] = useState<ApprovalRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_approvals');
    return saved ? JSON.parse(saved) : INITIAL_APPROVALS;
  });

  const [reminders, setReminders] = useState<ServiceReminder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_reminders');
    return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // UI state
  const [selectedView, setSelectedView] = useState<string>('dashboard');
  const [activeJobCard, setActiveJobCard] = useState<JobCard | null>(null);

  // Printable document modal state
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [printableDocType, setPrintableDocType] = useState<string>('job_card');
  const [printableTargetJob, setPrintableTargetJob] = useState<JobCard | null>(null);
  const [printableInvoice, setPrintableInvoice] = useState<Invoice | null>(null);
  const [printableReceipt, setPrintableReceipt] = useState<PaymentReceipt | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_users', JSON.stringify(users));
    localStorage.setItem(STORAGE_KEY + '_customers', JSON.stringify(customers));
    localStorage.setItem(STORAGE_KEY + '_vehicles', JSON.stringify(vehicles));
    localStorage.setItem(STORAGE_KEY + '_rates', JSON.stringify(rateList));
    localStorage.setItem(STORAGE_KEY + '_parts', JSON.stringify(parts));
    localStorage.setItem(STORAGE_KEY + '_jobs', JSON.stringify(jobCards));
    localStorage.setItem(STORAGE_KEY + '_invoices', JSON.stringify(invoices));
    localStorage.setItem(STORAGE_KEY + '_payments', JSON.stringify(payments));
    localStorage.setItem(STORAGE_KEY + '_cash_closings', JSON.stringify(cashClosings));
    localStorage.setItem(STORAGE_KEY + '_expenses', JSON.stringify(expenses));
    localStorage.setItem(STORAGE_KEY + '_approvals', JSON.stringify(approvals));
    localStorage.setItem(STORAGE_KEY + '_reminders', JSON.stringify(reminders));
    localStorage.setItem(STORAGE_KEY + '_audit_logs', JSON.stringify(auditLogs));
    localStorage.setItem(STORAGE_KEY + '_notifications', JSON.stringify(notifications));
  }, [users, customers, vehicles, rateList, parts, jobCards, invoices, payments, cashClosings, expenses, approvals, reminders, auditLogs, notifications]);

  // Log audit helper
  const logAudit = (action: string, module: string, recordId: string, recordIdentifier: string, oldValue?: string, newValue?: string) => {
    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      userId: currentUser.id,
      userName: `${currentUser.name} (${currentUser.designation})`,
      userRole: currentUser.role,
      action,
      module,
      recordId,
      recordIdentifier,
      oldValue,
      newValue,
      timestamp: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Switch role helper
  const switchRole = (role: UserRole) => {
    const foundUser = users.find((u) => u.role === role);
    if (foundUser) {
      setCurrentUser(foundUser);
      logAudit('SWITCH_ROLE', 'Authentication', foundUser.id, foundUser.name, currentUser.role, role);
    }
  };

  // User management
  const addUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: `usr_${Date.now()}`,
    };
    setUsers((prev) => [...prev, newUser]);
    logAudit('CREATE_USER', 'User Management', newUser.id, newUser.name, undefined, `${newUser.role} - ${newUser.designation}`);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const updated = { ...u, ...updates };
          logAudit('UPDATE_USER', 'User Management', id, u.name, JSON.stringify(u), JSON.stringify(updated));
          return updated;
        }
        return u;
      })
    );
  };

  // Customers & Vehicles
  const addCustomer = (data: Omit<Customer, 'id' | 'totalVisits' | 'totalSpent' | 'outstandingBalance' | 'createdDate'>) => {
    const newCust: Customer = {
      ...data,
      id: `cust_${Date.now()}`,
      totalVisits: 1,
      totalSpent: 0,
      outstandingBalance: 0,
      createdDate: new Date().toISOString().split('T')[0],
      lastVisitDate: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCust, ...prev]);
    logAudit('CREATE_CUSTOMER', 'CRM', newCust.id, `${newCust.name} (${newCust.phone})`, undefined, JSON.stringify(newCust));
    return newCust;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          return { ...c, ...updates };
        }
        return c;
      })
    );
  };

  const addVehicle = (data: Omit<Vehicle, 'id' | 'totalVisits'>) => {
    const newVeh: Vehicle = {
      ...data,
      id: `veh_${Date.now()}`,
      totalVisits: 1,
      lastServiceDate: new Date().toISOString().split('T')[0],
    };
    setVehicles((prev) => [newVeh, ...prev]);
    logAudit('REGISTER_VEHICLE', 'Reception', newVeh.id, `${newVeh.registrationNumber} (${newVeh.make} ${newVeh.model})`, undefined, newVeh.category);
    return newVeh;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return { ...v, ...updates };
        }
        return v;
      })
    );
  };

  const getVehicleHistory = (vehicleId: string) => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    const customer = customers.find((c) => c.id === vehicle?.customerId);
    const jobs = jobCards.filter((j) => j.vehicleId === vehicleId);
    return { vehicle, customer, jobs };
  };

  // Master Rate Lookup
  const getRatesForCategory = (rateId: string, category: VehicleCategory) => {
    const item = rateList.find((r) => r.id === rateId);
    if (!item) return { actual: 0, least: 0 };
    return item.rates[category] || { actual: 0, least: 0 };
  };

  const updateRateItem = (id: string, updates: Partial<RateItem>) => {
    setRateList((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updated = { ...r, ...updates };
          logAudit('UPDATE_RATE', 'Rate Management', id, r.displayName, JSON.stringify(r.rates), JSON.stringify(updated.rates));
          return updated;
        }
        return r;
      })
    );
  };

  const addRateItem = (item: Omit<RateItem, 'id' | 'code'>) => {
    const newCode = `SVC-${String(rateList.length + 1).padStart(3, '0')}`;
    const newRate: RateItem = {
      ...item,
      id: `rate_${Date.now()}`,
      code: newCode,
    };
    setRateList((prev) => [...prev, newRate]);
    logAudit('CREATE_RATE', 'Rate Management', newRate.id, newRate.displayName, undefined, JSON.stringify(newRate.rates));
  };

  // Job Card Creation
  const createJobCard = (data: {
    customerId: string;
    vehicleId: string;
    mileageIn: number;
    fuelLevel: 'E' | '1/4' | '1/2' | '3/4' | 'F';
    customerComplaint: string;
    department: 'mechanical' | 'bodyshop' | 'both';
    priority: JobPriority;
    expectedDeliveryDate: string;
    selectedServices: { rateId: string; customRate?: number }[];
    damageMarkers?: DamageMarker[];
    securityRemarks?: string;
  }) => {
    const customer = customers.find((c) => c.id === data.customerId);
    const vehicle = vehicles.find((v) => v.id === data.vehicleId);

    if (!customer || !vehicle) {
      throw new Error('Customer or Vehicle not found.');
    }

    const nextNumber = `AC-2026-${String(jobCards.length + 1).padStart(6, '0')}`;

    // Process services with rate enforcement
    const services: JobServiceItem[] = data.selectedServices.map((svc) => {
      const rateInfo = rateList.find((r) => r.id === svc.rateId);
      const rates = getRatesForCategory(svc.rateId, vehicle.category);
      const appliedRate = svc.customRate !== undefined ? svc.customRate : rates.actual;
      const isBelowLeast = appliedRate < rates.least;

      return {
        id: `js_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        rateId: svc.rateId,
        serviceName: rateInfo?.displayName || 'Custom Service',
        category: rateInfo?.category || 'Periodic Maintenance',
        department: rateInfo?.department || 'mechanical',
        assignedDesignation: rateInfo?.suggestedDesignation,
        vehicleCategory: vehicle.category,
        actualRate: rates.actual,
        leastRate: rates.least,
        appliedRate,
        isBelowLeastRate: isBelowLeast,
        leastRateApproved: !isBelowLeast, // true if not below least rate
        status: 'pending',
        isAdditionalWork: false,
        additionalWorkApproved: true,
      };
    });

    const subtotalLabour = services.reduce((sum, s) => sum + s.appliedRate, 0);

    const newJob: JobCard = {
      id: `job_${Date.now()}`,
      jobNumber: nextNumber,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      vehicleId: vehicle.id,
      vehicleReg: vehicle.registrationNumber,
      vehicleDetails: `${vehicle.make} ${vehicle.model} (${vehicle.year} - ${vehicle.variant})`,
      vehicleCategory: vehicle.category,
      mileageIn: data.mileageIn,
      fuelLevel: data.fuelLevel,
      customerComplaint: data.customerComplaint,
      department: data.department,
      priority: data.priority,
      status: 'department_assigned',
      createdAt: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      expectedDeliveryDate: data.expectedDeliveryDate,
      services,
      parts: [],
      damageMarkers: data.damageMarkers || [],
      arrivalPhotos: [],
      workPhotos: [],
      securityRemarks: data.securityRemarks,
      receptionistId: currentUser.id,
      subtotalLabour,
      subtotalParts: 0,
      discountAmount: 0,
      taxAmount: 0,
      grandTotal: subtotalLabour,
      advancePaid: 0,
      balanceDue: subtotalLabour,
      isLocked: false,
    };

    // If any service was below least rate, trigger approval request for Owner
    services.forEach((s) => {
      if (s.isBelowLeastRate) {
        createApprovalRequest(
          'below_least_rate',
          newJob.id,
          `Rate PKR ${s.appliedRate.toLocaleString()} is below Least Rate PKR ${s.leastRate.toLocaleString()} for ${s.serviceName}`,
          s.actualRate,
          s.appliedRate
        );
      }
    });

    setJobCards((prev) => [newJob, ...prev]);

    // Update customer and vehicle visit counters
    updateCustomer(customer.id, {
      totalVisits: (customer.totalVisits || 0) + 1,
      lastVisitDate: new Date().toISOString().split('T')[0],
    });
    updateVehicle(vehicle.id, {
      totalVisits: (vehicle.totalVisits || 0) + 1,
      currentMileage: data.mileageIn,
      lastServiceDate: new Date().toISOString().split('T')[0],
    });

    // Notify Department Manager
    const targetDepartmentRole: UserRole =
      data.department === 'mechanical' ? 'mechanical_manager' : 'bodyshop_manager';

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: `New Job Assigned: ${newJob.jobNumber}`,
        message: `${vehicle.registrationNumber} (${vehicle.make} ${vehicle.model}) assigned with ${services.length} services.`,
        type: newJob.priority === 'urgent' || newJob.priority === 'vip' ? 'alert' : 'info',
        module: data.department === 'mechanical' ? 'Mechanical' : 'Body Shop',
        targetRole: targetDepartmentRole,
        linkId: newJob.id,
        createdAt: new Date().toLocaleTimeString(),
        isRead: false,
      },
      ...prev,
    ]);

    logAudit(
      'CREATE_JOB_CARD',
      'Reception / Job Cards',
      newJob.id,
      newJob.jobNumber,
      undefined,
      `Vehicle: ${newJob.vehicleReg} | Est: PKR ${newJob.grandTotal.toLocaleString()}`
    );

    return newJob;
  };

  // Update Job Card Status with validations
  const updateJobCardStatus = (jobId: string, newStatus: JobCardStatus, remarks?: string): { success: boolean; message: string } => {
    const job = jobCards.find((j) => j.id === jobId);
    if (!job) return { success: false, message: 'Job Card not found.' };

    // Validation: Cannot mark ready for billing or delivered without QC
    if (newStatus === 'ready_for_billing' || newStatus === 'ready_for_delivery' || newStatus === 'vehicle_delivered') {
      if (!job.qcInspection || job.qcInspection.status !== 'passed') {
        return {
          success: false,
          message: 'Quality Control (QC) inspection has not passed yet. Job cannot proceed to billing or delivery.',
        };
      }
    }

    // Validation: Cannot deliver without invoice & payment
    if (newStatus === 'vehicle_delivered') {
      const inv = invoices.find((i) => i.jobCardId === jobId);
      if (!inv) {
        return { success: false, message: 'Invoice must be generated before releasing vehicle for delivery.' };
      }
      if (inv.balance > 0) {
        return {
          success: false,
          message: `Outstanding balance of PKR ${inv.balance.toLocaleString()} exists. Payment settlement or authorized credit required before release.`,
        };
      }
    }

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          const updated = {
            ...j,
            status: newStatus,
            actualDeliveryDate: newStatus === 'vehicle_delivered' ? new Date().toLocaleString() : j.actualDeliveryDate,
          };
          logAudit('UPDATE_JOB_STATUS', 'Job Workflow', jobId, j.jobNumber, j.status, newStatus + (remarks ? ` (${remarks})` : ''));
          return updated;
        }
        return j;
      })
    );

    return { success: true, message: `Job Card status transitioned to ${newStatus.replace(/_/g, ' ').toUpperCase()}` };
  };

  // Assign technician to a service item in Job Card
  const assignTechnicianToService = (jobId: string, serviceItemId: string, techId: string) => {
    const tech = users.find((u) => u.id === techId);
    if (!tech) return;

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          const updatedServices = j.services.map((s) => {
            if (s.id === serviceItemId) {
              return {
                ...s,
                assignedTechnicianId: tech.id,
                assignedTechnicianName: tech.name,
                assignedDesignation: tech.designation,
                status: 'in_progress' as const,
              };
            }
            return s;
          });
          return {
            ...j,
            services: updatedServices,
            status: j.status === 'department_assigned' || j.status === 'manager_review' ? 'work_in_progress' : j.status,
          };
        }
        return j;
      })
    );

    logAudit('ASSIGN_TECHNICIAN', 'Department Management', jobId, serviceItemId, undefined, `Assigned to ${tech.name} (${tech.designation})`);
  };

  // Update Service Status by technician or manager
  const updateServiceStatus = (
    jobId: string,
    serviceItemId: string,
    status: 'pending' | 'in_progress' | 'completed' | 'paused',
    notes?: string
  ) => {
    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          const updatedServices = j.services.map((s) => {
            if (s.id === serviceItemId) {
              return {
                ...s,
                status,
                technicianNotes: notes || s.technicianNotes,
              };
            }
            return s;
          });

          // If all services completed, prompt manager verification
          const allCompleted = updatedServices.every((s) => s.status === 'completed');

          return {
            ...j,
            services: updatedServices,
            status: allCompleted && j.status === 'work_in_progress' ? 'work_completed' : j.status,
          };
        }
        return j;
      })
    );

    logAudit('UPDATE_SERVICE_PROGRESS', 'Technician Work', jobId, serviceItemId, undefined, `Status: ${status} | Notes: ${notes || 'N/A'}`);
  };

  // Request Additional Work by technician
  const requestAdditionalWork = (jobId: string, rateId: string, reason: string) => {
    const job = jobCards.find((j) => j.id === jobId);
    const rateInfo = rateList.find((r) => r.id === rateId);
    if (!job || !rateInfo) return;

    const rates = getRatesForCategory(rateId, job.vehicleCategory);

    const newService: JobServiceItem = {
      id: `js_add_${Date.now()}`,
      rateId,
      serviceName: rateInfo.displayName,
      category: rateInfo.category,
      department: rateInfo.department,
      assignedDesignation: rateInfo.suggestedDesignation,
      vehicleCategory: job.vehicleCategory,
      actualRate: rates.actual,
      leastRate: rates.least,
      appliedRate: rates.actual,
      isBelowLeastRate: false,
      leastRateApproved: true,
      status: 'pending',
      technicianNotes: `Additional work discovered: ${reason}`,
      isAdditionalWork: true,
      additionalWorkApproved: false, // Requires manager review
    };

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            services: [...j.services, newService],
            status: 'additional_work_required',
          };
        }
        return j;
      })
    );

    // Create approval notification for manager
    createApprovalRequest('additional_work', jobId, reason, undefined, rates.actual);

    logAudit('REQUEST_ADDITIONAL_WORK', 'Mechanical / Body Shop', jobId, job.jobNumber, undefined, `Service: ${rateInfo.displayName} - Reason: ${reason}`);
  };

  // Manager approves additional work
  const approveAdditionalWork = (jobId: string, serviceItemId: string) => {
    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          const updatedServices = j.services.map((s) => {
            if (s.id === serviceItemId) {
              return { ...s, additionalWorkApproved: true, status: 'in_progress' as const };
            }
            return s;
          });
          const newSubtotalLabour = updatedServices.filter((s) => s.additionalWorkApproved).reduce((sum, s) => sum + s.appliedRate, 0);
          const newGrandTotal = newSubtotalLabour + j.subtotalParts - j.discountAmount + j.taxAmount;

          return {
            ...j,
            services: updatedServices,
            subtotalLabour: newSubtotalLabour,
            grandTotal: newGrandTotal,
            balanceDue: newGrandTotal - j.advancePaid,
            status: 'work_in_progress',
          };
        }
        return j;
      })
    );

    logAudit('APPROVE_ADDITIONAL_WORK', 'Department Manager', jobId, serviceItemId, undefined, 'Manager authorized additional work for billing');
  };

  // Add parts to Job Card & deduct inventory
  const addPartToJob = (jobId: string, partId: string, quantity: number): { success: boolean; message: string } => {
    const part = parts.find((p) => p.id === partId);
    if (!part) return { success: false, message: 'Part not found.' };
    if (part.currentStock < quantity) {
      return { success: false, message: `Insufficient stock. Only ${part.currentStock} units available in ${part.location}.` };
    }

    const jobPart: JobPartItem = {
      id: `jp_${Date.now()}`,
      partId: part.id,
      partNumber: part.partNumber,
      partName: part.name,
      unitPrice: part.sellingPrice,
      costPrice: part.purchasePrice,
      quantity,
      totalPrice: part.sellingPrice * quantity,
      isIssued: true,
      issuedBy: currentUser.name,
      issuedAt: new Date().toLocaleString(),
      warrantyMonths: 6,
    };

    // Deduct stock
    updatePartStock(partId, -quantity, `Issued to Job Card ${jobId}`);

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          const updatedParts = [...j.parts, jobPart];
          const newSubtotalParts = updatedParts.reduce((sum, p) => sum + p.totalPrice, 0);
          const newGrandTotal = j.subtotalLabour + newSubtotalParts - j.discountAmount + j.taxAmount;

          return {
            ...j,
            parts: updatedParts,
            subtotalParts: newSubtotalParts,
            grandTotal: newGrandTotal,
            balanceDue: newGrandTotal - j.advancePaid,
          };
        }
        return j;
      })
    );

    logAudit('ISSUE_PARTS_TO_JOB', 'Parts & Inventory', jobId, part.partNumber, undefined, `Qty: ${quantity} x PKR ${part.sellingPrice}`);
    return { success: true, message: `${quantity}x ${part.name} issued to Job Card.` };
  };

  // Cancel Job Card (Strict No Permanent Deletion rule)
  const cancelJobCard = (jobId: string, reason: string) => {
    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            status: 'cancelled',
            cancellationReason: reason,
            cancelledBy: `${currentUser.name} (${currentUser.designation})`,
          };
        }
        return j;
      })
    );

    logAudit('CANCEL_JOB_CARD', 'Job Management', jobId, jobId, undefined, `Cancelled by ${currentUser.name}: ${reason}`);
  };

  // Submit QC Inspection
  const submitQCInspection = (jobId: string, inspectionData: Omit<QCInspection, 'id' | 'inspectedAt'>) => {
    const inspection: QCInspection = {
      ...inspectionData,
      id: `qc_${Date.now()}`,
      inspectedAt: new Date().toLocaleString(),
    };

    const nextStatus: JobCardStatus =
      inspection.status === 'passed'
        ? 'ready_for_billing'
        : inspection.status === 'rework_required'
        ? 'work_in_progress'
        : 'manager_review';

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            qcInspection: inspection,
            status: nextStatus,
          };
        }
        return j;
      })
    );

    logAudit('SUBMIT_QC_INSPECTION', 'Quality Control', jobId, jobId, undefined, `Result: ${inspection.status.toUpperCase()} by ${inspection.inspectorName}`);
  };

  // Deliver Vehicle Release Gate Pass
  const deliverVehicle = (jobId: string, data: { receivedBy: string; remarks?: string; mileageOut?: number }): { success: boolean; message: string } => {
    const job = jobCards.find((j) => j.id === jobId);
    if (!job) return { success: false, message: 'Job not found.' };

    const inv = invoices.find((i) => i.jobCardId === jobId);
    if (!inv || inv.balance > 0) {
      return { success: false, message: 'Payment settlement must be complete before generating Gate Pass and releasing vehicle.' };
    }

    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            status: 'vehicle_delivered',
            actualDeliveryDate: new Date().toLocaleString(),
            mileageOut: data.mileageOut || j.mileageIn,
          };
        }
        return j;
      })
    );

    logAudit('DELIVER_VEHICLE', 'Gate Pass & Delivery', jobId, job.jobNumber, undefined, `Released to: ${data.receivedBy} | Remarks: ${data.remarks || 'None'}`);
    return { success: true, message: 'Gate Pass generated. Vehicle successfully marked as DELIVERED.' };
  };

  // Inventory & Parts Stock Adjustment
  const addPart = (partData: Omit<Part, 'id'>) => {
    const newPart: Part = {
      ...partData,
      id: `prt_${Date.now()}`,
    };
    setParts((prev) => [...prev, newPart]);
    logAudit('ADD_NEW_PART', 'Inventory', newPart.id, `${newPart.partNumber} - ${newPart.name}`, undefined, `Stock: ${newPart.currentStock}`);
  };

  const updatePartStock = (partId: string, delta: number, reason: string) => {
    setParts((prev) =>
      prev.map((p) => {
        if (p.id === partId) {
          const newStock = Math.max(0, p.currentStock + delta);
          logAudit('ADJUST_STOCK', 'Inventory', partId, p.partNumber, `Stock: ${p.currentStock}`, `Stock: ${newStock} (${reason})`);
          return { ...p, currentStock: newStock };
        }
        return p;
      })
    );
  };

  // Generate Invoice from approved Job Card work
  const generateInvoice = (jobId: string, discount = 0, taxRate = 0, notes?: string): Invoice => {
    const job = jobCards.find((j) => j.id === jobId);
    const customer = customers.find((c) => c.id === job?.customerId);

    if (!job || !customer) {
      throw new Error('Job Card or Customer not found.');
    }

    const labourTotal = job.subtotalLabour;
    const partsTotal = job.subtotalParts;
    const taxAmount = (labourTotal + partsTotal - discount) * (taxRate / 100);
    const grandTotal = Math.round(labourTotal + partsTotal - discount + taxAmount);
    const advance = job.advancePaid || 0;
    const balance = Math.max(0, grandTotal - advance);

    const nextInvoiceNum = `INV-2026-${String(invoices.length + 1).padStart(6, '0')}`;

    const newInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: nextInvoiceNum,
      jobCardId: job.id,
      jobNumber: job.jobNumber,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerAddress: customer.address,
      vehicleReg: job.vehicleReg,
      vehicleModel: job.vehicleDetails,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date().toISOString().split('T')[0],
      labourTotal,
      partsTotal,
      discount,
      tax: taxAmount,
      grandTotal,
      paidAmount: advance,
      balance,
      status: balance === 0 ? 'paid' : advance > 0 ? 'partial' : 'unpaid',
      generatedBy: `${currentUser.name} (Cashier & Finance)`,
      notes,
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    // Update job card invoice details
    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            status: 'invoice_generated',
            discountAmount: discount,
            taxAmount,
            grandTotal,
            balanceDue: balance,
          };
        }
        return j;
      })
    );

    logAudit('GENERATE_INVOICE', 'Cashier & Finance', newInvoice.id, newInvoice.invoiceNumber, undefined, `Total: PKR ${grandTotal.toLocaleString()} | Due: PKR ${balance.toLocaleString()}`);
    return newInvoice;
  };

  // Record Payment Receipt
  const recordPayment = (data: {
    invoiceId?: string;
    jobCardId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    referenceNumber?: string;
    isAdvance?: boolean;
    notes?: string;
  }): PaymentReceipt => {
    const job = jobCards.find((j) => j.id === data.jobCardId);
    const customer = customers.find((c) => c.id === job?.customerId);
    const invoice = data.invoiceId ? invoices.find((i) => i.id === data.invoiceId) : invoices.find((i) => i.jobCardId === data.jobCardId);

    const nextReceiptNum = `RCP-2026-${String(payments.length + 1).padStart(6, '0')}`;

    const receipt: PaymentReceipt = {
      id: `rcp_${Date.now()}`,
      receiptNumber: nextReceiptNum,
      invoiceId: invoice?.id || 'ADVANCE',
      invoiceNumber: invoice?.invoiceNumber || `ADV-${job?.jobNumber || '000'}`,
      jobCardId: data.jobCardId,
      jobNumber: job?.jobNumber || '',
      customerId: customer?.id || '',
      customerName: customer?.name || 'Walk-in Customer',
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      referenceNumber: data.referenceNumber,
      date: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      receivedBy: currentUser.id,
      receivedByName: currentUser.name,
      isAdvance: !!data.isAdvance,
      notes: data.notes,
    };

    setPayments((prev) => [receipt, ...prev]);

    // Update Job Card financial balances
    setJobCards((prev) =>
      prev.map((j) => {
        if (j.id === data.jobCardId) {
          const newAdvance = (j.advancePaid || 0) + data.amount;
          const newBalance = Math.max(0, j.grandTotal - newAdvance);
          return {
            ...j,
            advancePaid: newAdvance,
            balanceDue: newBalance,
            status: newBalance === 0 ? 'ready_for_delivery' : 'payment_pending',
          };
        }
        return j;
      })
    );

    // Update Invoice if linked
    if (invoice) {
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id === invoice.id) {
            const newPaid = inv.paidAmount + data.amount;
            const newBal = Math.max(0, inv.grandTotal - newPaid);
            return {
              ...inv,
              paidAmount: newPaid,
              balance: newBal,
              status: newBal === 0 ? 'paid' : 'partial',
            };
          }
          return inv;
        })
      );
    }

    // Update customer total spending
    if (customer) {
      updateCustomer(customer.id, {
        totalSpent: (customer.totalSpent || 0) + data.amount,
      });
    }

    logAudit('RECEIVE_PAYMENT', 'Cashier & Finance', receipt.id, receipt.receiptNumber, undefined, `Amount: PKR ${data.amount.toLocaleString()} via ${data.paymentMethod}`);
    return receipt;
  };

  // Submit Daily Cash Closing
  const submitDailyCashClosing = (actualCash: number, discrepancyReason?: string, notes?: string): DailyCashClosing => {
    const today = new Date().toISOString().split('T')[0];

    // Compute all payments received today
    const todaysPayments = payments.filter((p) => p.date.includes(today) || p.date.includes('2026-08-31'));
    const cashReceived = todaysPayments.filter((p) => p.paymentMethod === 'cash').reduce((sum, p) => sum + p.amount, 0);
    const cardPayments = todaysPayments.filter((p) => p.paymentMethod === 'credit_debit_card').reduce((sum, p) => sum + p.amount, 0);
    const bankTransfers = todaysPayments.filter((p) => p.paymentMethod === 'bank_transfer').reduce((sum, p) => sum + p.amount, 0);
    const otherPayments = todaysPayments.filter((p) => p.paymentMethod === 'cheque' || p.paymentMethod === 'easypaisa_jazzcash').reduce((sum, p) => sum + p.amount, 0);

    const expensesPaid = expenses.reduce((sum, e) => sum + e.amount, 0);
    const openingCash = 25000;
    const expectedClosingCash = openingCash + cashReceived - expensesPaid;
    const difference = actualCash - expectedClosingCash;
    const isDiscrepancy = Math.abs(difference) > 0;

    const record: DailyCashClosing = {
      id: `close_${Date.now()}`,
      date: today,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      openingCash,
      cashReceived,
      cardPayments,
      bankTransfers,
      otherPayments,
      refundsPaid: 0,
      expensesPaid,
      expectedClosingCash,
      actualClosingCash: actualCash,
      difference,
      isDiscrepancy,
      discrepancyReason: isDiscrepancy ? discrepancyReason : undefined,
      verifiedByOwner: false,
      status: isDiscrepancy ? 'investigating' : 'submitted',
      notes,
    };

    setCashClosings((prev) => [record, ...prev]);

    if (isDiscrepancy) {
      setNotifications((prev) => [
        {
          id: `notif_${Date.now()}`,
          title: 'Cash Closing Discrepancy Alert',
          message: `Daily cash difference of PKR ${difference.toLocaleString()} detected by Cashier ${currentUser.name}.`,
          type: 'alert',
          module: 'Finance',
          targetRole: 'owner_admin',
          createdAt: new Date().toLocaleTimeString(),
          isRead: false,
        },
        ...prev,
      ]);
    }

    logAudit('SUBMIT_DAILY_CASH_CLOSING', 'Cashier & Finance', record.id, today, undefined, `Expected: PKR ${expectedClosingCash.toLocaleString()} | Actual: PKR ${actualCash.toLocaleString()} | Diff: PKR ${difference.toLocaleString()}`);
    return record;
  };

  const verifyCashClosing = (closingId: string) => {
    setCashClosings((prev) =>
      prev.map((c) => {
        if (c.id === closingId) {
          return { ...c, verifiedByOwner: true, verifiedAt: new Date().toLocaleString(), status: 'approved' };
        }
        return c;
      })
    );
    logAudit('VERIFY_CASH_CLOSING', 'Owner Audit', closingId, closingId, 'Status: Submitted', 'Status: Approved by Owner');
  };

  const addExpense = (expenseData: Omit<ExpenseRecord, 'id' | 'paidBy' | 'paidByName'>) => {
    const record: ExpenseRecord = {
      ...expenseData,
      id: `exp_${Date.now()}`,
      paidBy: currentUser.id,
      paidByName: currentUser.name,
    };
    setExpenses((prev) => [record, ...prev]);
    logAudit('RECORD_EXPENSE', 'Cashier & Finance', record.id, record.description, undefined, `PKR ${record.amount.toLocaleString()} (${record.category})`);
  };

  // Approval workflows
  const createApprovalRequest = (type: ApprovalRequest['type'], jobId: string, reason: string, origVal?: number, reqVal?: number) => {
    const job = jobCards.find((j) => j.id === jobId);
    const request: ApprovalRequest = {
      id: `appr_${Date.now()}`,
      type,
      jobCardId: jobId,
      jobNumber: job?.jobNumber || '',
      requestedBy: currentUser.id,
      requestedByName: currentUser.name,
      requestedAt: new Date().toLocaleString(),
      status: 'pending',
      reason,
      originalValue: origVal,
      requestedValue: reqVal,
    };

    setApprovals((prev) => [request, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: `Approval Required: ${type.replace(/_/g, ' ').toUpperCase()}`,
        message: `${currentUser.name} requested approval for ${job?.jobNumber || 'Job'}: ${reason}`,
        type: 'warning',
        module: 'Approvals',
        targetRole: 'owner_admin',
        linkId: request.id,
        createdAt: new Date().toLocaleTimeString(),
        isRead: false,
      },
      ...prev,
    ]);

    logAudit('CREATE_APPROVAL_REQUEST', 'Approvals', request.id, type, undefined, reason);
  };

  const handleApproval = (requestId: string, status: 'approved' | 'rejected', remarks?: string) => {
    const request = approvals.find((a) => a.id === requestId);
    if (!request) return;

    setApprovals((prev) =>
      prev.map((a) => {
        if (a.id === requestId) {
          return {
            ...a,
            status,
            approvedBy: currentUser.id,
            approvedByName: currentUser.name,
            actionTakenAt: new Date().toLocaleString(),
            remarks,
          };
        }
        return a;
      })
    );

    // If below least rate was approved, mark service items as approved
    if (request.type === 'below_least_rate' && status === 'approved' && request.jobCardId) {
      setJobCards((prev) =>
        prev.map((j) => {
          if (j.id === request.jobCardId) {
            return {
              ...j,
              services: j.services.map((s) => ({ ...s, leastRateApproved: true })),
            };
          }
          return j;
        })
      );
    }

    logAudit('DECIDE_APPROVAL', 'Approvals', requestId, request.type, 'pending', `${status.toUpperCase()} by ${currentUser.name}: ${remarks || 'None'}`);
  };

  // Reminders
  const addReminder = (reminderData: Omit<ServiceReminder, 'id' | 'status'>) => {
    const newRem: ServiceReminder = {
      ...reminderData,
      id: `rem_${Date.now()}`,
      status: 'pending',
    };
    setReminders((prev) => [newRem, ...prev]);
  };

  const updateReminderStatus = (id: string, status: ServiceReminder['status']) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const clearNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <DMSContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        users,
        addUser,
        updateUser,
        customers,
        vehicles,
        addCustomer,
        updateCustomer,
        addVehicle,
        updateVehicle,
        getVehicleHistory,
        jobCards,
        activeJobCard,
        setActiveJobCard,
        createJobCard,
        updateJobCardStatus,
        assignTechnicianToService,
        updateServiceStatus,
        requestAdditionalWork,
        approveAdditionalWork,
        addPartToJob,
        cancelJobCard,
        submitQCInspection,
        deliverVehicle,
        rateList,
        getRatesForCategory,
        updateRateItem,
        addRateItem,
        parts,
        addPart,
        updatePartStock,
        invoices,
        payments,
        cashClosings,
        expenses,
        generateInvoice,
        recordPayment,
        submitDailyCashClosing,
        verifyCashClosing,
        addExpense,
        approvals,
        createApprovalRequest,
        handleApproval,
        reminders,
        addReminder,
        updateReminderStatus,
        auditLogs,
        logAudit,
        notifications,
        markNotificationRead,
        clearNotifications,
        selectedView,
        setSelectedView,
        isPrintModalOpen,
        setIsPrintModalOpen,
        printableDocType,
        setPrintableDocType,
        printableTargetJob,
        setPrintableTargetJob,
        printableInvoice,
        setPrintableInvoice,
        printableReceipt,
        setPrintableReceipt,
      }}
    >
      {children}
    </DMSContext.Provider>
  );
};

export const useDMS = () => {
  const context = useContext(DMSContext);
  if (!context) {
    throw new Error('useDMS must be used within a DMSProvider');
  }
  return context;
};
