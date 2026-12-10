import React from 'react';
import { TransactionProvider, useTransaction } from './context/TransactionContext';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { ExploreView } from './components/customer/ExploreView';
import { AuctionsView } from './components/customer/AuctionsView';
import { MyAutoBidView } from './components/customer/MyAutoBidView';
import { JourneyView } from './components/customer/JourneyView';
import { AccountView } from './components/customer/AccountView';
import { AuctionWorkspaceModal } from './components/customer/AuctionWorkspaceModal';
import { AuctionRoomDashboard } from './components/roles/AuctionRoomDashboard';
import { ExporterDashboard } from './components/roles/ExporterDashboard';
import { ShippingAgentDashboard } from './components/roles/ShippingAgentDashboard';
import { ClearingAgentDashboard } from './components/roles/ClearingAgentDashboard';
import { AutoBidTeamDashboard } from './components/roles/AutoBidTeamDashboard';
import { PrivacyPolicyView } from './components/common/PrivacyPolicyView';
import { OnboardingFlow } from './components/common/OnboardingFlow';
import { LoginModal } from './components/common/LoginModal';
import { ShieldAlert, Lock, ArrowLeft, Shield } from 'lucide-react';

const AccessDeniedView: React.FC<{ requiredRole: string; onReturn: () => void }> = ({
  requiredRole,
  onReturn,
}) => {
  return (
    <div className="max-w-lg mx-auto my-12 p-8 bg-white rounded-2xl border border-red-200 shadow-xl text-center font-sans space-y-4">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <div>
        <span className="text-[11px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 rounded bg-red-100 text-red-800">
          HTTP 403 · Access Restricted
        </span>
        <h2 className="text-xl font-bold text-slate-900 mt-3">Unauthorized Workspace Console</h2>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          This operational console requires verified <strong className="text-slate-900">{requiredRole}</strong> credentials. Your current account does not have authorization to view this internal workflow.
        </p>
      </div>

      <div className="pt-2">
        <button
          onClick={onReturn}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677FF] hover:bg-[#1466dc] text-white text-xs font-bold transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Authorized Portal</span>
        </button>
      </div>
    </div>
  );
};

const MainLayout: React.FC = () => {
  const {
    role,
    customerTab,
    selectedVehicleId,
    closeVehicleDetail,
    currentUser,
    setRole,
    showOnboarding,
    completeGuestOnboarding,
    completeAccountOnboarding,
  } = useTransaction();
  const [onboardingAuthModal, setOnboardingAuthModal] = React.useState<{
    open: boolean;
    mode: 'login' | 'register';
  }>({ open: false, mode: 'login' });
  const [showPrivacy, setShowPrivacy] = React.useState<boolean>(() => {
    return window.location.search.includes('view=privacy') || window.location.pathname.includes('privacy');
  });

  // Render view corresponding to selected role and tab with strict RBAC checking
  const renderContent = () => {
    if (showPrivacy) {
      return <PrivacyPolicyView onBack={() => setShowPrivacy(false)} />;
    }

    // 1. Exporter Desk
    if (role === 'exporter') {
      if (currentUser?.role === 'EXPORTER' || currentUser?.role === 'ADMIN') {
        return <ExporterDashboard />;
      }
      return <AccessDeniedView requiredRole="EXPORTER" onReturn={() => setRole('customer')} />;
    }

    // 2. Shipping Line Console
    if (role === 'shipping_agent') {
      if (currentUser?.role === 'SHIPPING_PARTNER' || currentUser?.role === 'ADMIN') {
        return <ShippingAgentDashboard />;
      }
      return <AccessDeniedView requiredRole="SHIPPING_PARTNER" onReturn={() => setRole('customer')} />;
    }

    // 3. Clearing Agent Desk
    if (role === 'clearing_agent') {
      if (currentUser?.role === 'CLEARING_AGENT' || currentUser?.role === 'ADMIN') {
        return <ClearingAgentDashboard />;
      }
      return <AccessDeniedView requiredRole="CLEARING_AGENT" onReturn={() => setRole('customer')} />;
    }

    // 4. AutoBid Operations / Escrow Verifier Desk
    if (role === 'autobid_team') {
      if (currentUser?.role === 'ADMIN') {
        return <AutoBidTeamDashboard />;
      }
      return <AccessDeniedView requiredRole="ADMIN" onReturn={() => setRole('customer')} />;
    }

    // 5. Auction Floor
    if (role === 'auction_room') {
      return <AuctionRoomDashboard />;
    }

    // Customer View (Section 3: Exactly 5 destinations)
    switch (customerTab) {
      case 'explore':
        return <ExploreView />;
      case 'auctions':
        return <AuctionsView />;
      case 'my_autobid':
        return <MyAutoBidView />;
      case 'journey':
        return <JourneyView />;
      case 'account':
        return <AccountView />;
      default:
        return <ExploreView />;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col font-sans bg-[#F7F9FC] text-[#0B1F33] selection:bg-[#00A6A6]/20 selection:text-[#00A6A6] transition-colors duration-200 overflow-x-hidden"
    >
      {/* Global Header */}
      <Header />

      {/* Main Content Viewport */}
      <main
        className={`flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 md:pb-12 ${
          role === 'customer' ? 'pb-24' : 'pb-8'
        }`}
      >
        {renderContent()}
      </main>

      {/* Mobile Bottom Navigation (Only for Customer role) */}
      <BottomNav />

      {/* Vehicle Detail / Auction Workspace Modal */}
      {selectedVehicleId && (
        <AuctionWorkspaceModal
          vehicleId={selectedVehicleId}
          onClose={closeVehicleDetail}
        />
      )}

      {/* Minimalist Footing conforming to AutoBid Deep Navy Authority */}
      <footer className="border-t border-slate-200 bg-[#0B1F33] py-6 px-4 sm:px-6 lg:px-8 text-xs text-[#64748B] hidden md:block">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-wide">AutoBid</span>
            <span>·</span>
            <span>From auction rooms to your doorstep, stay in control.</span>
          </div>

          <div className="flex items-center gap-4 text-slate-300">
            <span>You decide. AutoBid facilitates.</span>
            <span>·</span>
            <span>KRA & NTSA Integrated</span>
            <span>·</span>
            <button
              onClick={() => setShowPrivacy(true)}
              className="text-slate-300 hover:text-white underline cursor-pointer flex items-center gap-1 font-semibold"
            >
              <Shield className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Privacy Policy &amp; Data Rights</span>
            </button>
          </div>
        </div>
      </footer>

      {showOnboarding && (
        <OnboardingFlow
          onContinueAsGuest={completeGuestOnboarding}
          onOpenAuthModal={(mode) => setOnboardingAuthModal({ open: true, mode })}
        />
      )}

      <LoginModal
        isOpen={onboardingAuthModal.open}
        initialMode={onboardingAuthModal.mode}
        onClose={() => setOnboardingAuthModal((prev) => ({ ...prev, open: false }))}
        onAuthSuccess={() => {
          completeAccountOnboarding();
          setOnboardingAuthModal((prev) => ({ ...prev, open: false }));
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <TransactionProvider>
      <MainLayout />
    </TransactionProvider>
  );
}
