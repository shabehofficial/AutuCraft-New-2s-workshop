import React, { useState } from 'react';
import { DMSProvider, useDMS } from './context/DMSContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// Dashboards
import { OwnerDashboard } from './components/dashboard/OwnerDashboard';
import { GuardDashboard } from './components/dashboard/GuardDashboard';
import { ReceptionDashboard } from './components/dashboard/ReceptionDashboard';
import { MechanicalManagerDashboard } from './components/dashboard/MechanicalManagerDashboard';
import { BodyShopManagerDashboard } from './components/dashboard/BodyShopManagerDashboard';
import { TechnicianDashboard } from './components/dashboard/TechnicianDashboard';
import { CashierFinanceDashboard } from './components/dashboard/CashierFinanceDashboard';

// Workshop & Operational Modules
import { LiveStatusBoard } from './components/workshop/LiveStatusBoard';
import { RateCardManager } from './components/rates/RateCardManager';
import { ApprovalCenter } from './components/approvals/ApprovalCenter';
import { PartsManager } from './components/inventory/PartsManager';
import { CustomerManager } from './components/crm/CustomerManager';
import { ServiceReminders } from './components/reminders/ServiceReminders';
import { ReportsCenter } from './components/reports/ReportsCenter';
import { AuditLogViewer } from './components/audit/AuditLogViewer';

// Modals
import { CreateJobCardModal } from './components/workshop/CreateJobCardModal';
import { JobCardDetailModal } from './components/workshop/JobCardDetailModal';
import { QualityControlModal } from './components/workshop/QualityControlModal';
import { PrintDocumentsModal } from './components/print/PrintDocumentsModal';
import { JobCard } from './types';

const MainDMSLayout: React.FC = () => {
  const { selectedView, jobCards } = useDMS();

  // Modal states
  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState(false);
  const [selectedDetailJob, setSelectedDetailJob] = useState<JobCard | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedQCJob, setSelectedQCJob] = useState<JobCard | null>(null);
  const [isQCModalOpen, setIsQCModalOpen] = useState(false);

  const handleOpenDetailModal = (job: JobCard) => {
    setSelectedDetailJob(job);
    setIsDetailModalOpen(true);
  };

  const handleOpenQCModal = (job: JobCard) => {
    setSelectedQCJob(job);
    setIsQCModalOpen(true);
  };

  const handleJobCreated = (jobId: string) => {
    const found = jobCards.find((j) => j.id === jobId);
    if (found) {
      setSelectedDetailJob(found);
      setIsDetailModalOpen(true);
    }
  };

  const renderActiveView = () => {
    switch (selectedView) {
      case 'owner_dashboard':
        return (
          <OwnerDashboard
            onOpenJobDetail={handleOpenDetailModal}
            onCreateJob={() => setIsCreateJobModalOpen(true)}
          />
        );
      case 'guard_entry':
        return <GuardDashboard onQuickJobCreated={handleJobCreated} />;
      case 'reception_intake':
        return (
          <ReceptionDashboard
            onOpenJobDetail={handleOpenDetailModal}
            onCreateJob={() => setIsCreateJobModalOpen(true)}
          />
        );
      case 'mechanical_manager':
        return (
          <MechanicalManagerDashboard
            onOpenJobDetail={handleOpenDetailModal}
            onOpenQCModal={handleOpenQCModal}
          />
        );
      case 'bodyshop_manager':
        return (
          <BodyShopManagerDashboard
            onOpenJobDetail={handleOpenDetailModal}
            onOpenQCModal={handleOpenQCModal}
          />
        );
      case 'technician_station':
        return <TechnicianDashboard />;
      case 'cashier_finance':
        return <CashierFinanceDashboard onOpenJobDetail={handleOpenDetailModal} />;
      case 'live_status_board':
        return (
          <LiveStatusBoard
            onOpenJobDetail={handleOpenDetailModal}
            onCreateJob={() => setIsCreateJobModalOpen(true)}
          />
        );
      case 'rate_card_manager':
        return <RateCardManager />;
      case 'approval_center':
        return <ApprovalCenter />;
      case 'parts_inventory':
        return <PartsManager />;
      case 'customer_crm':
        return <CustomerManager />;
      case 'service_reminders':
        return <ServiceReminders />;
      case 'reports_analytics':
        return <ReportsCenter />;
      case 'audit_trail':
        return <AuditLogViewer />;
      default:
        return (
          <OwnerDashboard
            onOpenJobDetail={handleOpenDetailModal}
            onCreateJob={() => setIsCreateJobModalOpen(true)}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 text-gray-900 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <Header onCreateJobClick={() => setIsCreateJobModalOpen(true)} />

        {/* Dynamic View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{renderActiveView()}</div>
        </main>
      </div>

      {/* Global Modals */}
      <GlobalSearchModal onSelectJob={handleOpenDetailModal} />

      <CreateJobCardModal
        isOpen={isCreateJobModalOpen}
        onClose={() => setIsCreateJobModalOpen(false)}
        onSuccess={handleJobCreated}
      />

      <JobCardDetailModal
        job={selectedDetailJob}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onOpenQCModal={handleOpenQCModal}
      />

      <QualityControlModal
        job={selectedQCJob}
        isOpen={isQCModalOpen}
        onClose={() => setIsQCModalOpen(false)}
      />

      <PrintDocumentsModal />
    </div>
  );
};

export default function App() {
  return (
    <DMSProvider>
      <MainDMSLayout />
    </DMSProvider>
  );
}
