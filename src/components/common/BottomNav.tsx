import React from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { CustomerTab } from '../../types';
import { Compass, Gavel, UserCheck, Route, ShieldCheck } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { customerTab, setCustomerTab, role, liveCountdownSeconds } = useTransaction();

  if (role !== 'customer') {
    return null; // Bottom customer nav is strictly for Customer role
  }

  const items: { id: CustomerTab; label: string; icon: React.ReactNode; badge?: boolean }[] = [
    {
      id: 'explore',
      label: 'Explore',
      icon: <Compass className="w-5 h-5" />,
    },
    {
      id: 'auctions',
      label: 'Auctions',
      icon: <Gavel className="w-5 h-5" />,
      badge: true, // Indicates live active auction
    },
    {
      id: 'my_autobid',
      label: 'My AutoBid',
      icon: <UserCheck className="w-5 h-5" />,
    },
    {
      id: 'journey',
      label: 'MyMotor',
      icon: <Route className="w-5 h-5" />,
    },
    {
      id: 'account',
      label: 'Account',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1F33] border-t border-slate-800 pb-safe">
      <nav className="flex items-center justify-around px-2 py-1.5 max-w-md mx-auto">
        {items.map((item) => {
          const isActive = customerTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCustomerTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors relative min-w-[56px] ${
                isActive ? 'text-[#1677FF]' : 'text-[#64748B] hover:text-slate-200'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge && item.id === 'auctions' && (
                  <span className="absolute -top-1 -right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-1 tracking-tight font-medium ${
                  isActive ? 'text-[#0F9D8A] font-bold' : 'text-slate-400'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <div className="w-4 h-0.5 bg-[#0F9D8A] rounded-full mt-0.5" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
