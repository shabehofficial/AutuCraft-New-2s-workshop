/**
 * AutoCraft Workshop DMS — Core Types
 * Near Allama Iqbal Hospital, Attawa GT Road, Gujranwala
 */

export type UserRole =
  | 'owner_admin'
  | 'guard'
  | 'receptionist'
  | 'mechanical_manager'
  | 'technician_mechanical'
  | 'technician_electrical_ac'
  | 'technician_wheel'
  | 'bodyshop_manager'
  | 'technician_denter'
  | 'technician_painter'
  | 'technician_detailing'
  | 'technician_wash'
  | 'cashier_finance';

export type DepartmentType =
  | 'management'
  | 'security'
  | 'reception'
  | 'mechanical'
  | 'bodyshop'
  | 'cashier_finance';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  username: string;
  role: UserRole;
  department: DepartmentType;
  designation: string;
  status: 'active' | 'inactive';
  joiningDate: string;
  avatarUrl?: string;
  lastLogin: string;
  permissions: string[];
}

export type VehicleCategory =
  | 'cars_sedans' // Up to 1800cc
  | 'suvs' // Hilux, Fortuner, Vigo
  | 'heavy_luxury'; // Land Cruiser / Prado / Hiace

export interface Vehicle {
  id: string;
  customerId: string;
  registrationNumber: string; // e.g. LEB-21-4589
  make: string; // e.g. Toyota
  model: string; // e.g. Fortuner
  variant: string; // e.g. Sigma 4 2.8
  year: number; // e.g. 2023
  engineCC: number; // e.g. 2755
  category: VehicleCategory;
  vinChassis: string;
  engineNumber: string;
  color: string;
  currentMileage: number;
  totalVisits: number;
  lastServiceDate?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  address: string;
  city: string;
  totalVisits: number;
  totalSpent: number;
  outstandingBalance: number;
  customerType: 'retail' | 'fleet' | 'vip' | 'corporate';
  createdDate: string;
  lastVisitDate?: string;
  notes?: string;
}

export type JobPriority = 'normal' | 'high' | 'urgent' | 'vip';

export type JobCardStatus =
  | 'vehicle_arrived'
  | 'reception_inspection'
  | 'job_card_created'
  | 'department_assigned'
  | 'manager_review'
  | 'technician_assigned'
  | 'work_in_progress'
  | 'additional_work_required'
  | 'work_completed'
  | 'manager_verification'
  | 'quality_control'
  | 'ready_for_billing'
  | 'invoice_generated'
  | 'payment_pending'
  | 'ready_for_delivery'
  | 'vehicle_delivered'
  | 'job_closed'
  | 'cancelled';

export interface RateItem {
  id: string;
  code: string;
  originalName: string; // Preserved original name
  displayName: string; // Clean standardized display name
  category: ServiceCategory;
  department: 'mechanical' | 'bodyshop';
  suggestedDesignation: string;
  unit: string;
  rates: {
    cars_sedans: { actual: number; least: number };
    suvs: { actual: number; least: number };
    heavy_luxury: { actual: number; least: number };
  };
  isActive: boolean;
  notes?: string;
}

export type ServiceCategory =
  | 'Periodic Maintenance'
  | 'General Repair (Engine)'
  | 'Brake System Repair'
  | 'Drivetrain System Repair'
  | 'Suspension System Repair'
  | 'Steering System Repair'
  | 'Electrical & AC Repair'
  | 'Body, Denting, Paint & Detailing';

export interface JobServiceItem {
  id: string;
  rateId: string;
  serviceName: string;
  category: ServiceCategory;
  department: 'mechanical' | 'bodyshop';
  assignedTechnicianId?: string;
  assignedTechnicianName?: string;
  assignedDesignation?: string;
  vehicleCategory: VehicleCategory;
  actualRate: number;
  leastRate: number;
  appliedRate: number;
  isBelowLeastRate: boolean;
  leastRateApproved: boolean;
  approvalRequestId?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'paused';
  technicianNotes?: string;
  isAdditionalWork: boolean;
  additionalWorkApproved: boolean;
  durationMinutes?: number;
}

export interface JobPartItem {
  id: string;
  partId: string;
  partNumber: string;
  partName: string;
  unitPrice: number;
  costPrice: number;
  quantity: number;
  totalPrice: number;
  isIssued: boolean;
  issuedBy?: string;
  issuedAt?: string;
  warrantyMonths?: number;
}

export interface DamageMarker {
  id: string;
  type: 'scratch' | 'dent' | 'broken' | 'paint_chip';
  location: string;
  severity: 'minor' | 'moderate' | 'severe';
  x: number; // 0-100% position on vehicle diagram
  y: number;
  notes?: string;
}

export interface JobCard {
  id: string;
  jobNumber: string; // e.g. AC-2026-000001
  customerId: string;
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleReg: string;
  vehicleDetails: string;
  vehicleCategory: VehicleCategory;
  mileageIn: number;
  mileageOut?: number;
  fuelLevel: 'E' | '1/4' | '1/2' | '3/4' | 'F';
  customerComplaint: string;
  managerDiagnosis?: string;
  department: 'mechanical' | 'bodyshop' | 'both';
  priority: JobPriority;
  status: JobCardStatus;
  createdAt: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  services: JobServiceItem[];
  parts: JobPartItem[];
  damageMarkers: DamageMarker[];
  arrivalPhotos: string[];
  workPhotos: string[];
  securityRemarks?: string;
  receivedByGuardId?: string;
  receptionistId: string;
  mechanicalManagerId?: string;
  bodyShopManagerId?: string;
  subtotalLabour: number;
  subtotalParts: number;
  discountAmount: number;
  discountReason?: string;
  discountApprovedBy?: string;
  taxAmount: number;
  grandTotal: number;
  advancePaid: number;
  balanceDue: number;
  isLocked: boolean;
  qcInspection?: QCInspection;
  cancellationReason?: string;
  cancelledBy?: string;
}

export interface QCInspectionItem {
  id: string;
  label: string;
  passed: boolean;
  remarks?: string;
}

export interface QCInspection {
  id: string;
  inspectorName: string;
  inspectedAt: string;
  status: 'passed' | 'failed' | 'rework_required';
  items: QCInspectionItem[];
  notes: string;
  reworkDepartment?: 'mechanical' | 'bodyshop';
}

export interface Part {
  id: string;
  partNumber: string;
  name: string;
  brand: string;
  supplier: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  currentStock: number;
  minStock: number;
  location: string;
  department: 'mechanical' | 'bodyshop' | 'general';
  isActive: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. INV-2026-000142
  jobCardId: string;
  jobNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  vehicleReg: string;
  vehicleModel: string;
  date: string;
  dueDate: string;
  labourTotal: number;
  partsTotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paidAmount: number;
  balance: number;
  status: 'unpaid' | 'partial' | 'paid' | 'refunded' | 'cancelled';
  generatedBy: string;
  notes?: string;
}

export type PaymentMethod = 'cash' | 'bank_transfer' | 'credit_debit_card' | 'cheque' | 'easypaisa_jazzcash';

export interface PaymentReceipt {
  id: string;
  receiptNumber: string; // e.g. RCP-2026-000891
  invoiceId: string;
  invoiceNumber: string;
  jobCardId: string;
  jobNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  date: string;
  receivedBy: string;
  receivedByName: string;
  isAdvance: boolean;
  notes?: string;
}

export interface DailyCashClosing {
  id: string;
  date: string;
  cashierId: string;
  cashierName: string;
  openingCash: number;
  cashReceived: number;
  cardPayments: number;
  bankTransfers: number;
  otherPayments: number;
  refundsPaid: number;
  expensesPaid: number;
  expectedClosingCash: number;
  actualClosingCash: number;
  difference: number;
  isDiscrepancy: boolean;
  discrepancyReason?: string;
  verifiedByOwner: boolean;
  verifiedAt?: string;
  notes?: string;
  status: 'submitted' | 'approved' | 'investigating';
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'workshop_supplies' | 'utilities' | 'tool_maintenance' | 'staff_tea_meal' | 'fuel' | 'miscellaneous';
  description: string;
  amount: number;
  paidBy: string;
  paidByName: string;
  receiptUrl?: string;
}

export type ApprovalType =
  | 'below_least_rate'
  | 'special_discount'
  | 'job_cancellation'
  | 'refund_request'
  | 'additional_work';

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  jobCardId?: string;
  jobNumber?: string;
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  originalValue?: number;
  requestedValue?: number;
  approvedBy?: string;
  approvedByName?: string;
  actionTakenAt?: string;
  remarks?: string;
}

export interface ServiceReminder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleReg: string;
  vehicleModel: string;
  serviceType: 'oil_change' | 'brake_service' | 'wheel_alignment' | 'ac_service' | 'general_tuning';
  dueDate: string;
  dueMileage: number;
  status: 'pending' | 'sent' | 'completed' | 'cancelled';
  lastServiceDate: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: string;
  recordId: string;
  recordIdentifier: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
  ipAddress?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  module: string;
  targetRole?: UserRole | 'all';
  targetUserId?: string;
  linkId?: string;
  createdAt: string;
  isRead: boolean;
}
