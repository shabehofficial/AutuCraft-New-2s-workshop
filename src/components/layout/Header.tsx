import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { AutoCraftLogo } from '../common/AutoCraftLogo';
import { UserRole } from '../../types';
import {
  Search,
  Bell,
  PlusCircle,
  Car,
  ChevronDown,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  FileText,
  DollarSign,
  Printer,
} from 'lucide-react';

interface HeaderProps {
  onOpenGlobalSearch: () => void;
  onOpenNewJobModal: () => void;
  onOpenQuickArrivalModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenGlobalSearch,
  onOpenNewJobModal,
  onOpenQuickArrivalModal,
}) => {
  const {
    currentUser,
    switchRole,
    users,
    notifications,
    markNotificationRead,
    clearNotifications,
    jobCards,
    approvals,
    setSelectedView,
    setIsPrintModalOpen,
    setPrintableDocType,
    setPrintableTargetJob,
  } = useDMS();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.isRead);
  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;
  const vehiclesInside = jobCards.filter((j) => j.status !== 'vehicle_delivered' && j.status !== 'cancelled').length;
  const urgentJobsCount = jobCards.filter(
    (j) => (j.priority === 'urgent' || j.priority === 'vip') && j.status !== 'vehicle_delivered' && j.status !== 'cancelled'
  ).length;

  const roleLabels: Record<UserRole, { title: string; dept: string; color: string }> = {
    owner_admin: { title: 'Owner / Super Admin', dept: 'Executive Management', color: 'bg-red-600 text-white' },
    guard: { title: 'Security Guard', dept: 'Main Gate & Security', color: 'bg-slate-700 text-white' },
    receptionist: { title: 'Receptionist / Advisor', dept: 'Customer Intake & Billing', color: 'bg-blue-600 text-white' },
    mechanical_manager: { title: 'Mechanical Manager', dept: 'Mechanical Department', color: 'bg-amber-600 text-white' },
    technician_mechanical: { title: 'Engine / Mech Technician', dept: 'Mechanical Bay 1', color: 'bg-emerald-600 text-white' },
    technician_electrical_ac: { title: 'Electrical & AC Technician', dept: 'Diagnostic & AC Bay', color: 'bg-cyan-600 text-white' },
    technician_wheel: { title: 'Wheel Alignment Tech', dept: '3D Alignment Bay', color: 'bg-indigo-600 text-white' },
    bodyshop_manager: { title: 'Body Shop Manager', dept: 'Body & Paint Department', color: 'bg-purple-600 text-white' },
    technician_denter: { title: 'Denter Specialist', dept: 'Denting Bay', color: 'bg-orange-600 text-white' },
    technician_painter: { title: 'Oven Bake Painter', dept: 'Paint Booth', color: 'bg-pink-600 text-white' },
    technician_detailing: { title: 'Detailing & Ceramic Tech', dept: 'Detailing Studio', color: 'bg-teal-600 text-white' },
    technician_wash: { title: 'Car Wash Technician', dept: 'Washing Bay', color: 'bg-sky-600 text-white' },
    cashier_finance: { title: 'Cashier & Finance Officer', dept: 'Cashier & Accounts', color: 'bg-red-700 text-white' },
  };

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    setIsRoleDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-xs app-header no-print">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-6">
          <div className="cursor-pointer" onClick={() => setSelectedView('dashboard')}>
            <AutoCraftLogo size="md" />
          </div>

          {/* Real-time Workshop Pulse Metrics */}
          <div className="hidden xl:flex items-center gap-3 pl-4 border-l border-gray-200 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-md text-gray-700 font-medium">
              <Car className="w-3.5 h-3.5 text-red-600" />
              <span>Inside Workshop:</span>
              <span className="font-bold text-gray-900">{vehiclesInside}</span>
            </div>

            {urgentJobsCount > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 rounded-md font-medium border border-red-200 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>Urgent Jobs:</span>
                <span className="font-bold">{urgentJobsCount}</span>
              </div>
            )}

            {pendingApprovalsCount > 0 && (
              <div
                onClick={() => setSelectedView('approvals')}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 rounded-md font-medium border border-amber-200 cursor-pointer hover:bg-amber-100 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Approvals Due:</span>
                <span className="font-bold">{pendingApprovalsCount}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-md mx-4 hidden md:block">
          <button
            id="btn-global-search-trigger"
            onClick={onOpenGlobalSearch}
            className="w-full flex items-center justify-between px-3.5 py-2 bg-gray-100 hover:bg-gray-150 border border-gray-200 rounded-lg text-xs text-gray-500 transition-all text-left shadow-2xs hover:border-gray-300"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-400" />
              <span>Search registration plate, customer, phone, Job #, VIN...</span>
            </div>
            <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-gray-200 rounded text-gray-400">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right: Actions & User Controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Create Action (role-aware) */}
          {(currentUser.role === 'owner_admin' || currentUser.role === 'receptionist' || currentUser.role === 'guard') && (
            <button
              id="btn-quick-create-job"
              onClick={currentUser.role === 'guard' && onOpenQuickArrivalModal ? onOpenQuickArrivalModal : onOpenNewJobModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{currentUser.role === 'guard' ? 'Vehicle Arrival' : 'New Job Card'}</span>
            </button>
          )}

          {/* Quick Print Center */}
          <button
            id="btn-header-print-center"
            title="Print Documents Center"
            onClick={() => {
              if (jobCards.length > 0) {
                setPrintableTargetJob(jobCards[0]);
                setPrintableDocType('job_card');
                setIsPrintModalOpen(true);
              }
            }}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          >
            <Printer className="w-4.5 h-4.5 text-gray-600" />
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="btn-notification-toggle"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotifs.length > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-gray-900">Notifications</span>
                    {unreadNotifs.length > 0 && (
                      <span className="px-1.5 py-0.2 bg-red-100 text-red-700 rounded-full text-[10px] font-bold">
                        {unreadNotifs.length} new
                      </span>
                    )}
                  </div>
                  <button
                    onClick={clearNotifications}
                    className="text-[11px] text-gray-500 hover:text-red-600 font-medium transition-colors"
                  >
                    Mark all read
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-400">No recent notifications</div>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-3 text-xs hover:bg-gray-50 cursor-pointer transition-colors ${
                          !n.isRead ? 'bg-red-50/40 font-medium' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-900">{n.title}</p>
                          <span className="text-[10px] text-gray-400 shrink-0">{n.createdAt}</span>
                        </div>
                        <p className="text-gray-600 mt-1 text-[11px] leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Role Switcher Simulation Dropdown */}
          <div className="relative">
            <button
              id="btn-role-switcher-toggle"
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-150 border border-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[130px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-red-600 font-semibold uppercase tracking-wider">
                  {roleLabels[currentUser.role]?.title}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden py-1">
                <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Role-Based Access Control Simulation
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    Switch between all 13 workshop roles instantly:
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto py-1">
                  {(Object.keys(roleLabels) as UserRole[]).map((roleKey) => {
                    const isSelected = currentUser.role === roleKey;
                    const meta = roleLabels[roleKey];
                    const matchedUser = users.find((u) => u.role === roleKey);

                    return (
                      <button
                        key={roleKey}
                        onClick={() => handleRoleSelect(roleKey)}
                        className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs transition-colors hover:bg-gray-50 ${
                          isSelected ? 'bg-red-50 text-red-700 font-bold' : 'text-gray-700'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-gray-900">{meta.title}</div>
                          <div className="text-[10px] text-gray-500">{matchedUser?.name || meta.dept}</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-red-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
