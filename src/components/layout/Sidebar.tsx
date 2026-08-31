import React from 'react';
import { useDMS } from '../../context/DMSContext';
import {
  LayoutDashboard,
  Kanban,
  FileText,
  DollarSign,
  Package,
  Users,
  CheckSquare,
  Clock,
  ShieldCheck,
  BarChart3,
  History,
  Tag,
  Settings,
  BellRing,
  Wrench,
  Car,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const { currentUser, approvals, jobCards, cashClosings } = useDMS();

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;
  const activeJobsCount = jobCards.filter((j) => j.status !== 'vehicle_delivered' && j.status !== 'cancelled').length;
  const pendingQCCount = jobCards.filter((j) => j.status === 'quality_control').length;

  // Role permissions filter
  const isOwner = currentUser.role === 'owner_admin';
  const isGuard = currentUser.role === 'guard';
  const isReception = currentUser.role === 'receptionist';
  const isMechMgr = currentUser.role === 'mechanical_manager';
  const isBodyMgr = currentUser.role === 'bodyshop_manager';
  const isCashier = currentUser.role === 'cashier_finance';
  const isTech = currentUser.role.startsWith('technician_');

  interface NavItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
    visible: boolean;
  }

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: isTech ? 'My Assigned Work' : isGuard ? 'Gate Security & Arrival' : 'Dashboard',
      icon: <LayoutDashboard className="w-4.5 h-4.5" />,
      visible: true,
    },
    {
      id: 'status_board',
      label: 'Live Status Board',
      icon: <Kanban className="w-4.5 h-4.5" />,
      badge: activeJobsCount > 0 ? activeJobsCount : undefined,
      badgeColor: 'bg-red-100 text-red-700',
      visible: !isGuard && !isTech,
    },
    {
      id: 'job_cards',
      label: 'Job Cards Registry',
      icon: <FileText className="w-4.5 h-4.5" />,
      badge: activeJobsCount > 0 ? activeJobsCount : undefined,
      badgeColor: 'bg-gray-200 text-gray-800',
      visible: !isGuard && !isTech,
    },
    {
      id: 'rate_card',
      label: 'Master Rate Cards',
      icon: <Tag className="w-4.5 h-4.5" />,
      visible: isOwner || isReception || isMechMgr || isBodyMgr || isCashier,
    },
    {
      id: 'qc_center',
      label: 'Quality Control (QC)',
      icon: <CheckSquare className="w-4.5 h-4.5" />,
      badge: pendingQCCount > 0 ? pendingQCCount : undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
      visible: isOwner || isMechMgr || isBodyMgr || isReception,
    },
    {
      id: 'finance',
      label: 'Cashier & Finance',
      icon: <DollarSign className="w-4.5 h-4.5" />,
      visible: isOwner || isCashier,
    },
    {
      id: 'inventory',
      label: 'Parts & Inventory',
      icon: <Package className="w-4.5 h-4.5" />,
      visible: isOwner || isMechMgr || isBodyMgr || isCashier,
    },
    {
      id: 'customers',
      label: 'Customer CRM & Fleet',
      icon: <Users className="w-4.5 h-4.5" />,
      visible: isOwner || isReception || isCashier,
    },
    {
      id: 'approvals',
      label: 'Approval Matrix',
      icon: <Clock className="w-4.5 h-4.5" />,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: 'bg-red-600 text-white',
      visible: isOwner || isMechMgr || isBodyMgr,
    },
    {
      id: 'reminders',
      label: 'Service Reminders',
      icon: <BellRing className="w-4.5 h-4.5" />,
      visible: isOwner || isReception,
    },
    {
      id: 'reports',
      label: 'Reports & KPIs',
      icon: <BarChart3 className="w-4.5 h-4.5" />,
      visible: isOwner || isCashier || isMechMgr || isBodyMgr,
    },
    {
      id: 'audit_logs',
      label: 'Audit Trail & Logs',
      icon: <History className="w-4.5 h-4.5" />,
      visible: isOwner,
    },
    {
      id: 'settings',
      label: 'Staff & Settings',
      icon: <Settings className="w-4.5 h-4.5" />,
      visible: isOwner,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 shrink-0 min-h-[calc(100vh-4rem)] flex flex-col justify-between sidebar no-print">
      <div className="py-4 px-3 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold tracking-wider text-gray-400 uppercase">
          Navigation Modules
        </div>

        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-red-50 text-red-700 font-bold border border-red-200/60 shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-red-600' : 'text-gray-400'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.badgeColor || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
      </div>

      {/* Workshop Location & Info Badge */}
      <div className="p-4 m-3 bg-gray-50 border border-gray-200 rounded-xl">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
          <Car className="w-4 h-4 text-red-600" />
          <span>AutoCraft Workshop</span>
        </div>
        <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
          Near Allama Iqbal Hospital, Attawa GT Road, Gujranwala
        </p>
        <div className="mt-2 pt-2 border-t border-gray-200 flex items-center justify-between text-[10px] text-gray-400">
          <span>DMS v2.6 Enterprise</span>
          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Online
          </span>
        </div>
      </div>
    </aside>
  );
};
