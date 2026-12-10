import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { Role } from '../../types';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronDown,
  User,
  Shield,
  ShieldCheck,
  Layers,
  Sparkles,
  X,
  ExternalLink,
  LogIn,
  LogOut,
  HelpCircle,
} from 'lucide-react';
import { LoginModal } from './LoginModal';
import { HowItWorksGuide } from './HowItWorksGuide';

export const Header: React.FC = () => {
  const {
    role,
    setRole,
    customerTab,
    setCustomerTab,
    notifications,
    unreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    activeTransaction,
    currentUser,
    isAuthenticated,
    logoutUser,
    resetOnboarding,
  } = useTransaction();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const roleLabels: Record<Role, { title: string; color: string; desc: string }> = {
    customer: {
      title: 'Customer View',
      color: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
      desc: 'Discover, bid, fund escrow & track journey',
    },
    auction_room: {
      title: 'Auction Room',
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      desc: 'Manage lots, live bid feed & hammer closure',
    },
    exporter: {
      title: 'Exporter Desk',
      color: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      desc: 'Vehicle intake, deregistration & JEVIC inspection',
    },
    shipping_agent: {
      title: 'Shipping Line',
      color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      desc: 'Ro-Ro bookings, Bill of Lading & vessel tracking',
    },
    clearing_agent: {
      title: 'Clearing Agent',
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      desc: 'Mombasa port discharge, KRA entry & NTSA plates',
    },
    autobid_team: {
      title: 'AutoBid Ops & Verifier',
      color: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      desc: 'Evidence review, payment release & audit compliance',
    },
  };

  const currentRoleConfig = roleLabels[role];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0B1F33] border-b border-[#1E293B] pt-safe pl-safe pr-safe text-white shadow-md font-sans">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Zone 1: AutoBid Brand Logo Lockup */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-2.5 cursor-pointer select-none group"
              onClick={() => {
                if (role === 'customer') setCustomerTab('explore');
              }}
            >
              {/* Monogram Box */}
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/80 flex items-center justify-center p-1 shrink-0 group-hover:border-slate-500 transition-colors">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                  {/* Structural 'A' Pillars (White on dark) */}
                  <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#ffffff" />
                  <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#ffffff" />
                  <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#ffffff" />
                  {/* Electric Blue & Marine Teal Swooshes */}
                  <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="#1677FF" />
                  <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="#00A6A6" />
                </svg>
              </div>

              {/* Wordmark */}
              <span className="text-xl font-bold tracking-tight text-white flex items-center">
                Auto<span className="text-[#1677FF]">Bid</span>
              </span>

              {/* Security Trust Indicator */}
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-[#00A6A6] font-medium tracking-tight">
                <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected
              </span>
            </div>
          </div>

          {/* Zone 2: Navigation Links (Desktop Customer) or Role Indicator */}
          {role === 'customer' ? (
            <nav className="hidden md:flex items-center gap-1 sm:gap-1.5 lg:gap-2">
              {[
                { id: 'explore', label: 'Explore' },
                { id: 'auctions', label: 'Auctions' },
                { id: 'my_autobid', label: 'My AutoBid' },
                { id: 'journey', label: 'MyMotor' },
                { id: 'account', label: 'Account' },
              ].map((item) => {
                const isActive = customerTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCustomerTab(item.id as any)}
                    className={`relative px-3.5 py-2 text-sm transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-[#94A3B8] hover:text-[#E2E8F0] font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#1677FF] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-300">
              <span className="font-medium text-slate-400">Operational Workspace:</span>
              <span className="px-2 py-0.5 rounded border font-mono-numbers text-[11px] bg-slate-900 border-slate-700 text-[#00A6A6] font-bold">
                {currentRoleConfig.title}
              </span>
              <span className="text-slate-600">·</span>
              <span className="truncate max-w-[260px] text-slate-400">{currentRoleConfig.desc}</span>
            </div>
          )}

          {/* Zone 3: Role Switcher, Quick Help & Notification Bell */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="How to use AutoBid"
              title="How to use AutoBid"
            >
              <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A6A6]" />
            </button>
            {/* Multi-Role Switcher - STRICTLY restricted to verified ADMIN */}
            {currentUser?.role === 'ADMIN' ? (
              <div className="relative">
                <button
                  onClick={() => setShowRoleMenu(!showRoleMenu)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${currentRoleConfig.color} hover:brightness-110`}
                  title="Admin Perspective Switcher"
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline font-medium text-purple-300">Admin View:</span>
                  <span className="font-bold">{currentRoleConfig.title.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                {showRoleMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowRoleMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white text-[#0B1220] border border-slate-200 rounded-xl shadow-2xl py-2 z-50 divide-y divide-slate-100">
                      <div className="px-3.5 py-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                        <span>Admin Role Inspector</span>
                        <span className="text-[10px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded font-mono">RBAC Root</span>
                      </div>
                      <div className="py-1">
                        {(Object.keys(roleLabels) as Role[]).map((rKey) => {
                          const isSelected = role === rKey;
                          const rInfo = roleLabels[rKey];
                          return (
                            <button
                              key={rKey}
                              onClick={() => {
                                setRole(rKey);
                                setShowRoleMenu(false);
                              }}
                              className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 text-xs transition-colors ${
                                isSelected ? 'bg-[#E6F5F2] text-[#0F9D8A] font-bold' : 'text-[#0B1220] hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full mt-1 shrink-0 ${
                                  isSelected ? 'bg-[#0F9D8A] ring-2 ring-[#0F9D8A]/30' : 'bg-slate-300'
                                }`}
                              />
                              <div>
                                <div className="font-semibold">{rInfo.title}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{rInfo.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="px-3.5 py-2 bg-slate-50 text-[10px] text-slate-500">
                        Admin view mode: inspect and audit individual role consoles.
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : role !== 'customer' ? (
              /* Non-admin partner: static status indicator, cannot switch */
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold select-none bg-slate-900 border-slate-700 text-[#00A6A6]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00A6A6]" />
                <span>{currentRoleConfig.title}</span>
              </div>
            ) : null}

            {/* Global Notification Bell (Rule 7: Constant Navy Bell, Semantic Indicator) */}
            <div className="relative">
              {(() => {
                // Determine highest-priority badge color across unread notifications
                const hasCritical = notifications.some((n) => !n.isRead && (n.title.toLowerCase().includes('reject') || n.title.toLowerCase().includes('failed') || n.title.toLowerCase().includes('dispute')));
                const hasAmber = notifications.some((n) => !n.isRead && (n.type === 'outbid' || n.type === 'action_required' || n.type === 'auction_live'));
                const hasGreen = notifications.some((n) => !n.isRead && (n.type === 'payment_released' || n.title.toLowerCase().includes('verified') || n.title.toLowerCase().includes('won')));
                
                const badgeColor = hasCritical
                  ? 'bg-[#DC2626]'
                  : hasAmber
                  ? 'bg-[#F59E0B]'
                  : hasGreen
                  ? 'bg-[#16A34A]'
                  : 'bg-[#0F9D8A]';

                return (
                  <button
                    onClick={() => setShowNotificationDrawer(!showNotificationDrawer)}
                    className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none"
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5 text-slate-200" />
                    {unreadNotificationCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${badgeColor}`} />
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ring-2 ring-[#0B1220] ${badgeColor}`} />
                      </span>
                    )}
                  </button>
                );
              })()}

              {/* Notification Drawer Modal */}
              {showNotificationDrawer && (
                <>
                  <div
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
                    onClick={() => setShowNotificationDrawer(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white text-[#0B1220] border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-[#0B1220] text-white">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-slate-200" />
                        <span className="text-xs font-bold text-white tracking-wide uppercase">
                          Notifications
                        </span>
                        {unreadNotificationCount > 0 && (
                          <span className="px-1.5 py-0.2 text-[10px] font-bold bg-[#0F9D8A] text-white rounded">
                            {unreadNotificationCount} new
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {unreadNotificationCount > 0 && (
                          <button
                            onClick={markAllNotificationsAsRead}
                            className="text-[11px] text-[#0F9D8A] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          onClick={() => setShowNotificationDrawer(false)}
                          className="text-slate-300 hover:text-white p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => {
                          // Rule 7 & 8: Semantic notification styling
                          const titleLower = notif.title.toLowerCase();
                          const isCritical = titleLower.includes('reject') || titleLower.includes('dispute') || titleLower.includes('failed');
                          const isAmber = notif.type === 'outbid' || notif.type === 'action_required' || notif.type === 'auction_live' || titleLower.includes('outbid') || titleLower.includes('required');
                          const isSuccess = notif.type === 'payment_released' || titleLower.includes('verified') || titleLower.includes('won') || titleLower.includes('cleared');

                          const dotColor = isCritical
                            ? 'bg-[#DC2626]'
                            : isAmber
                            ? 'bg-[#F59E0B]'
                            : isSuccess
                            ? 'bg-[#16A34A]'
                            : 'bg-[#0F9D8A]';

                          const cardBg = notif.isRead
                            ? 'bg-white text-slate-600 hover:bg-slate-50'
                            : isCritical
                            ? 'bg-[#FEF2F2] text-[#0B1220] hover:bg-[#FEE2E2]'
                            : isAmber
                            ? 'bg-[#FFFBEB] text-[#0B1220] hover:bg-[#FEF3C7]'
                            : isSuccess
                            ? 'bg-[#F0FDF4] text-[#0B1220] hover:bg-[#DCFCE7]'
                            : 'bg-[#E6F5F2]/40 text-[#0B1220] hover:bg-[#E6F5F2]/70';

                          return (
                            <div
                              key={notif.id}
                              onClick={() => {
                                markNotificationAsRead(notif.id);
                                if (notif.deepLinkTab && role === 'customer') {
                                  setCustomerTab(notif.deepLinkTab);
                                }
                                setShowNotificationDrawer(false);
                              }}
                              className={`p-3.5 text-xs cursor-pointer transition-colors ${cardBg}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-[#0B1220] flex items-center gap-1.5">
                                  <span className={`w-2 h-2 rounded-full ${dotColor} shrink-0`} />
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                  {notif.timestamp}
                                </span>
                              </div>
                              <p className="mt-1 text-[#374151] text-[11px] leading-relaxed">
                                {notif.message}
                              </p>
                              {notif.deepLinkTab && (
                                <div className="mt-1.5 text-[10px] text-[#0F9D8A] font-semibold inline-flex items-center gap-1">
                                  Open in {notif.deepLinkTab.replace('_', ' ')} →
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile / Login Area */}
            {isAuthenticated && currentUser ? (
              <div className="relative pl-2 border-l border-slate-700">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-800 transition-colors text-left"
                >
                  <div className="w-7 h-7 rounded-full bg-[#1677FF] flex items-center justify-center text-[11px] font-bold text-white select-none shadow-sm">
                    {currentUser.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                  <div className="hidden lg:block">
                    <div className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">
                      {currentUser.fullName.split(' ')[0]}
                    </div>
                    <div className="text-[10px] text-[#00A6A6] font-mono-numbers">
                      {currentUser.role}
                    </div>
                  </div>
                </button>

                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                    <div className="absolute right-0 mt-2 w-64 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-2xl py-2 z-50 divide-y divide-slate-100">
                      <div className="px-3.5 py-2.5">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {currentUser.fullName}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {currentUser.phone}
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1677FF]/10 text-[#1677FF] border border-[#1677FF]/20">
                            {currentUser.role}
                          </span>
                          {currentUser.kycApproved ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                              KYC Verified
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200">
                              KYC Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            setShowLoginModal(true);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <LogIn className="w-3.5 h-3.5 text-slate-400" />
                          <span>Switch / Demo Login</span>
                        </button>
                        <button
                          onClick={() => {
                            logoutUser();
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="pl-2 border-l border-slate-700">
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#1466dc] text-white text-xs font-bold shadow-sm transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />

      {/* How It Works Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-xs">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-extrabold text-[#0B1F33]">AutoBid Quick User Guide</span>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <HowItWorksGuide compact onDismiss={() => setShowHelpModal(false)} />
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">Want to view the welcome splash &amp; orientation again?</span>
              <button
                type="button"
                onClick={() => {
                  setShowHelpModal(false);
                  resetOnboarding();
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B1F33] font-semibold transition-colors cursor-pointer shrink-0"
              >
                Reset &amp; Replay Onboarding
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
