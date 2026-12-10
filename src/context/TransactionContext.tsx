import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Role,
  CustomerTab,
  Vehicle,
  VehicleTransaction,
  EvidenceDocument,
  PaymentLedgerEntry,
  BidRecord,
  NotificationItem,
  AuditLogEntry,
  MasterTransactionStatus,
  TransactionPhase,
  PhysicalLocationType,
  LocationReliability,
  CustodianType,
  LocationCustodyEvent,
  AuctionBiddingAccess,
  AccessStatus,
  AccessPaymentStatus,
  BidState,
} from '../types';
import {
  INITIAL_VEHICLES,
  INITIAL_TRANSACTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
} from '../data/mockData';
import {
  BackendUser,
  UpdateProfilePayload,
  SubmitKycPayload,
  KycDocumentMeta,
  getStoredUser,
  getStoredToken,
  getLocalOnboardingAcknowledged,
  setLocalOnboardingAcknowledged,
  login as apiLogin,
  logout as apiLogout,
  registerUserAccount as apiRegister,
  syncOnboardingAcknowledgement,
  fetchProfile as apiFetchProfile,
  updateProfile as apiUpdateProfile,
  submitKycPacket as apiSubmitKycPacket,
  mapBackendRoleToFrontend,
} from '../lib/auth';
import { apiClient } from '../lib/api';

interface TransactionContextType {
  role: Role;
  setRole: (role: Role) => void;
  customerTab: CustomerTab;
  setCustomerTab: (tab: CustomerTab) => void;

  // Authentication & Session
  currentUser: BackendUser | null;
  isAuthenticated: boolean;
  loginUser: (phone: string, password: string) => Promise<boolean>;
  registerUser: (payload: { fullName: string; phone: string; password: string }) => Promise<boolean>;
  logoutUser: () => void;
  showOnboarding: boolean;
  completeGuestOnboarding: () => void;
  completeAccountOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  updateUserProfile: (payload: UpdateProfilePayload) => Promise<BackendUser>;
  submitUserKyc: (payload: SubmitKycPayload) => Promise<{ user: BackendUser; documents: KycDocumentMeta[] }>;
  
  // Data
  vehicles: Vehicle[];
  transactions: VehicleTransaction[];
  activeTransactionId: string;
  setActiveTransactionId: (id: string) => void;
  activeTransaction: VehicleTransaction;
  
  selectedVehicleId: string | null;
  openVehicleDetail: (vehicleId: string) => void;
  closeVehicleDetail: () => void;
  
  bids: BidRecord[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  auditLogs: AuditLogEntry[];
  
  // Intelligent Continuity
  lastMeaningfulState: {
    tab: CustomerTab;
    transactionId?: string;
    vehicleId?: string;
    actionRequired?: string;
  };
  
  // Lot-Specific Paid Bidding Access
  biddingAccesses: AuctionBiddingAccess[];
  getBiddingAccess: (vehicleId: string) => AuctionBiddingAccess | undefined;
  initiateBiddingAccessPayment: (
    vehicleId: string,
    paymentMethod: 'mpesa' | 'card',
    phoneOrCardDetails?: string
  ) => Promise<{ success: boolean; transactionRef: string; message: string }>;
  confirmBiddingAccessPayment: (
    vehicleId: string,
    transactionRef: string
  ) => { success: boolean; access?: AuctionBiddingAccess; message: string };
  cancelPendingPayment: (vehicleId: string) => void;

  // Core Business Actions
  toggleWatchlist: (vehicleId: string) => void;
  placeBid: (
    vehicleId: string,
    amountJpy: number,
    maxBidJpy?: number
  ) => { success: boolean; message: string; bidState?: BidState };
  submitEvidence: (docData: {
    transactionId: string;
    vehicleId: string;
    phase: TransactionPhase;
    milestoneKey: any;
    documentType: string;
    fileName: string;
    fileSize: string;
    uploaderName: string;
    notes?: string;
  }) => void;
  verifyEvidence: (documentId: string, approved: boolean, reason?: string) => void;
  confirmCustomerDelivery: (transactionId: string) => void;
  adminReleaseFinalHoldback: (transactionId: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Physical Location & Custody Movement Logging
  recordLocationCustodyMovement: (
    transactionId: string,
    eventData: {
      locationName: string;
      locationType: PhysicalLocationType;
      country: string;
      cityOrPort: string;
      facilityName?: string;
      coordinates?: { lat: number; lng: number };
      custodian: string;
      custodianType: CustodianType;
      reportingParty: string;
      reportingRole: Role;
      reliability: LocationReliability;
      supportingEvidenceRef?: string;
      notes?: string;
    }
  ) => void;
  
  // Live Auction State
  liveCountdownSeconds: number;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<BackendUser | null>(() => getStoredUser());
  const [role, setRoleState] = useState<Role>(() => {
    const stored = getStoredUser();
    return stored ? mapBackendRoleToFrontend(stored.role) : 'customer';
  });
  const [customerTab, setCustomerTabState] = useState<CustomerTab>('explore');
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [transactions, setTransactions] = useState<VehicleTransaction[]>(INITIAL_TRANSACTIONS);
  const [activeTransactionId, setActiveTransactionId] = useState<string>('TX-2026-8812');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [liveCountdownSeconds, setLiveCountdownSeconds] = useState<number>(164); // 2m 44s
  const [biddingAccesses, setBiddingAccesses] = useState<AuctionBiddingAccess[]>([]);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    const token = getStoredToken();
    const stored = getStoredUser();
    if (token && stored?.onboardingAcknowledged) return false;
    return !getLocalOnboardingAcknowledged();
  });

  const isAuthenticated = !!currentUser && !!getStoredToken();

  const loginUser = async (phone: string, password: string): Promise<boolean> => {
    const result = await apiLogin(phone, password);
    if (result && result.user) {
      let userRecord = result.user;
      if (userRecord.onboardingAcknowledged) {
        setLocalOnboardingAcknowledged(true, 'account');
        setShowOnboarding(false);
      } else if (getLocalOnboardingAcknowledged()) {
        // Associate guest onboarding acknowledgement with newly authenticated account
        const synced = await syncOnboardingAcknowledgement(true).catch(() => null);
        if (synced) userRecord = synced;
        setLocalOnboardingAcknowledged(true, 'account');
        setShowOnboarding(false);
      }
      setCurrentUser(userRecord);
      const mappedRole = mapBackendRoleToFrontend(userRecord.role);
      setRoleState(mappedRole);
      return true;
    }
    return false;
  };

  const registerUser = async (payload: {
    fullName: string;
    phone: string;
    password: string;
  }): Promise<boolean> => {
    const acknowledged = getLocalOnboardingAcknowledged();
    await apiRegister({
      ...payload,
      onboardingAcknowledged: acknowledged,
    });
    return loginUser(payload.phone, payload.password);
  };

  const completeGuestOnboarding = () => {
    setLocalOnboardingAcknowledged(true, 'guest');
    setRoleState('customer');
    setCustomerTabState('explore');
    setShowOnboarding(false);
  };

  const completeAccountOnboarding = async () => {
    setLocalOnboardingAcknowledged(true, 'account');
    if (getStoredToken()) {
      const synced = await syncOnboardingAcknowledgement(true).catch(() => null);
      if (synced) {
        setCurrentUser(synced);
      }
    }
    setCustomerTabState('explore');
    setShowOnboarding(false);
  };

  const resetOnboarding = async () => {
    setLocalOnboardingAcknowledged(false);
    if (getStoredToken()) {
      const synced = await syncOnboardingAcknowledgement(false).catch(() => null);
      if (synced) {
        setCurrentUser(synced);
      }
    }
    setShowOnboarding(true);
  };

  const logoutUser = () => {
    apiLogout();
    setCurrentUser(null);
    setRoleState('customer');
  };

  const refreshUserProfile = async () => {
    if (!getStoredToken()) return;
    const fresh = await apiFetchProfile();
    setCurrentUser(fresh);
  };

  const updateUserProfile = async (payload: UpdateProfilePayload): Promise<BackendUser> => {
    const updated = await apiUpdateProfile(payload);
    setCurrentUser(updated);
    return updated;
  };

  const submitUserKyc = async (
    payload: SubmitKycPayload
  ): Promise<{ user: BackendUser; documents: KycDocumentMeta[] }> => {
    const result = await apiSubmitKycPacket(payload);
    if (result?.user) {
      setCurrentUser(result.user);
    }
    return result;
  };

  // Sync authenticated profile from backend on initial mount
  useEffect(() => {
    if (getStoredToken()) {
      apiFetchProfile()
        .then(async (profile) => {
          if (profile.onboardingAcknowledged) {
            setLocalOnboardingAcknowledged(true, 'account');
            setShowOnboarding(false);
            setCurrentUser(profile);
          } else if (getLocalOnboardingAcknowledged()) {
            const synced = await syncOnboardingAcknowledgement(true).catch(() => null);
            setLocalOnboardingAcknowledged(true, 'account');
            setShowOnboarding(false);
            setCurrentUser(synced ?? profile);
          } else {
            setCurrentUser(profile);
            setShowOnboarding(true);
          }
        })
        .catch(() => {
          // Keep cached user if offline or token expired
        });
    }
  }, []);

  // Load live vehicle catalog from NestJS API (fallback to initial data if backend starting)
  useEffect(() => {
    let isMounted = true;
    const fetchVehicles = async () => {
      try {
        const res = await apiClient.get<any[]>('/vehicles');
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          const mapped: Vehicle[] = res.data.map((bv) => ({
            id: bv.id,
            make: bv.make,
            model: bv.model,
            year: bv.year,
            grade: bv.trim || 'Standard Grade',
            mileageKm: bv.mileageKm || 45000,
            engineCc: bv.engineCc || 2000,
            fuelType: bv.fuelType === 'hybrid' ? 'Hybrid' : bv.fuelType === 'diesel' ? 'Diesel' : 'Petrol',
            transmission: 'Automatic',
            chassisVin: bv.chassisNumber || 'JAP-' + bv.id.slice(0, 8),
            exteriorColor: 'Pearl White',
            auctionHouse: 'USS Tokyo',
            auctionHouseId: 'AH-USS-TOKYO',
            auctionSource: 'USS Japan Net',
            auctionLocation: 'Tokyo, Japan',
            auctionDate: new Date().toISOString(),
            lotNumber: bv.id.slice(0, 5),
            auctionLotId: 'LOT-' + bv.id.slice(0, 5),
            auctionEventId: 'EVT-' + bv.id.slice(0, 5),
            startingBidJpy: 1800000,
            currentBidJpy: 2100000,
            minIncrementJpy: 50000,
            estimatedPurchaseCostKes: 2200000,
            estimatedLandedCostKes: (bv.estimatedDutyKes || 1100000) + 2400000,
            conditionScore: '4.5 / 5.0',
            imageUrl: (bv.images && bv.images[0]) || '/assets/images/car_landcruiser_prado_1790706201846.jpg',
            additionalImages: bv.images || [],
            auctionStatus: 'upcoming',
            biddingAccessFeeKes: 2500,
          }));
          setVehicles(mapped);
        }
      } catch (err) {
        // Graceful fallback to initial seed vehicles
      }
    };
    fetchVehicles();
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Initial Bids for Live Auction (Subaru Outback)
  const [bids, setBids] = useState<BidRecord[]>([
    {
      id: 'BID-01',
      vehicleId: 'VH-OUTBACK-2022',
      bidderId: 'USER-KE-99',
      bidderName: 'Bidder #4092 (Nairobi)',
      bidderRole: 'external_bidder',
      amountJpy: 2650000,
      amountKes: 2332000,
      timestamp: '2 mins ago',
      isWinning: false,
      status: 'outbid',
    },
    {
      id: 'BID-02',
      vehicleId: 'VH-OUTBACK-2022',
      bidderId: 'USER-JP-12',
      bidderName: 'Tokyo Dealer #81',
      bidderRole: 'external_bidder',
      amountJpy: 2750000,
      amountKes: 2420000,
      timestamp: '1 min ago',
      isWinning: false,
      status: 'outbid',
    },
    {
      id: 'BID-03',
      vehicleId: 'VH-OUTBACK-2022',
      bidderId: 'CURRENT-CUSTOMER',
      bidderName: 'Vin Kelyego (You)',
      bidderRole: 'customer',
      amountJpy: 2850000,
      amountKes: 2508000,
      timestamp: 'Just now',
      isWinning: true,
      status: 'winning',
    },
  ]);

  const [lastMeaningfulState, setLastMeaningfulState] = useState<{
    tab: CustomerTab;
    transactionId?: string;
    vehicleId?: string;
    actionRequired?: string;
  }>({
    tab: 'explore',
    transactionId: 'TX-2026-8812',
  });

  const activeTransaction =
    transactions.find((tx) => tx.id === activeTransactionId) || transactions[0];

  // Helper to record audit log
  const logAudit = (
    txId: string,
    user: string,
    actingRole: Role,
    action: string,
    details: string,
    previousState?: string,
    newState?: string
  ) => {
    const newEntry: AuditLogEntry = {
      id: `AUD-${Date.now()}`,
      transactionId: txId,
      user,
      role: actingRole,
      action,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      details,
      previousState,
      newState,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  // Switch role wrapper (Strictly guarded by user account permissions)
  const setRole = (newRole: Role) => {
    if (currentUser?.role === 'ADMIN') {
      // Super-user Admin can inspect any role perspective for auditing
      setRoleState(newRole);
    } else if (currentUser) {
      // Normal accounts are strictly locked to their authenticated role
      setRoleState(mapBackendRoleToFrontend(currentUser.role));
    } else {
      // Guests are strictly locked to public customer view
      setRoleState('customer');
    }
  };

  // Switch customer tab wrapper with continuity remembrance
  const setCustomerTab = (newTab: CustomerTab) => {
    setCustomerTabState(newTab);
    setLastMeaningfulState((prev) => ({ ...prev, tab: newTab }));
  };

  const openVehicleDetail = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setLastMeaningfulState((prev) => ({ ...prev, vehicleId }));
  };

  const closeVehicleDetail = () => {
    setSelectedVehicleId(null);
  };

  const toggleWatchlist = (vehicleId: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, isWatched: !v.isWatched } : v))
    );
  };

  // Live timer tick & subtle competitor bidding simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveCountdownSeconds((prev) => {
        if (prev <= 1) return 180; // Loop live auction demo
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Lot-Level Bidding Access Handlers
  const getBiddingAccess = (vehicleId: string): AuctionBiddingAccess | undefined => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return undefined;
    return biddingAccesses.find(
      (a) => a.vehicleId === vehicleId &&
             a.auctionLotId === vehicle.auctionLotId &&
             a.auctionEventId === vehicle.auctionEventId
    );
  };

  const initiateBiddingAccessPayment = async (
    vehicleId: string,
    paymentMethod: 'mpesa' | 'card',
    phoneOrCardDetails?: string
  ): Promise<{ success: boolean; transactionRef: string; message: string }> => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return { success: false, transactionRef: '', message: 'Vehicle not found.' };

    const currentCustomer = currentUser
      ? { id: currentUser.id, name: currentUser.fullName }
      : { id: 'CUST-DAVID-8812', name: 'David' };

    // Prevent duplicate active or pending access
    const existing = biddingAccesses.find(
      (a) => a.vehicleId === vehicleId &&
             a.auctionLotId === vehicle.auctionLotId &&
             a.auctionEventId === vehicle.auctionEventId
    );

    if (existing && existing.accessStatus === 'ACTIVE') {
      return {
        success: true,
        transactionRef: existing.paymentTransactionId || 'ACTIVE-ENTITLEMENT',
        message: 'Bidding access is already active for this lot.',
      };
    }

    if (existing && existing.accessStatus === 'PAYMENT_PENDING') {
      return {
        success: true,
        transactionRef: existing.paymentTransactionId || 'PENDING-TX',
        message: 'A payment transaction is already processing for this lot.',
      };
    }

    const txRef = paymentMethod === 'mpesa'
      ? `MPESA-STK-${Date.now().toString().slice(-7)}`
      : `CARD-AUTH-${Date.now().toString().slice(-7)}`;

    const newAccess: AuctionBiddingAccess = {
      id: `ACC-${Date.now()}`,
      customerId: currentCustomer.id,
      auctionHouseId: vehicle.auctionHouseId,
      auctionLotId: vehicle.auctionLotId,
      auctionEventId: vehicle.auctionEventId,
      vehicleId,
      paymentTransactionId: txRef,
      paymentMethod,
      feeAmount: vehicle.biddingAccessFeeKes || 2500,
      currency: 'KES',
      paymentStatus: 'PROCESSING',
      accessStatus: 'PAYMENT_PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBiddingAccesses((prev) => [
      ...prev.filter((a) => !(a.vehicleId === vehicleId && a.auctionLotId === vehicle.auctionLotId)),
      newAccess,
    ]);

    logAudit(
      vehicle.auctionLotId,
      currentCustomer.name,
      'customer',
      'ACCESS_PAYMENT_INITIATED',
      `Initiated bidding access fee payment of KES ${newAccess.feeAmount.toLocaleString()} via ${paymentMethod.toUpperCase()} for Lot #${vehicle.lotNumber} (${vehicle.auctionHouse}). Ref: ${txRef}`
    );

    return {
      success: true,
      transactionRef: txRef,
      message: paymentMethod === 'mpesa'
        ? `M-Pesa STK push sent to ${phoneOrCardDetails || '+254 712 345 678'}. Enter your PIN to authorize KES ${newAccess.feeAmount.toLocaleString()}.`
        : `Card authorization initiated for KES ${newAccess.feeAmount.toLocaleString()}.`,
    };
  };

  const confirmBiddingAccessPayment = (
    vehicleId: string,
    transactionRef: string
  ): { success: boolean; access?: AuctionBiddingAccess; message: string } => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return { success: false, message: 'Vehicle not found.' };

    const currentCustomer = currentUser
      ? { id: currentUser.id, name: currentUser.fullName }
      : { id: 'CUST-DAVID-8812', name: 'David' };
    const now = new Date().toISOString();

    let confirmedAccess: AuctionBiddingAccess | undefined;

    setBiddingAccesses((prev) => {
      const existing = prev.find(
        (a) => a.vehicleId === vehicleId && a.auctionLotId === vehicle.auctionLotId
      );

      if (existing) {
        confirmedAccess = {
          ...existing,
          paymentStatus: 'COMPLETED',
          accessStatus: 'ACTIVE',
          paymentTransactionId: transactionRef,
          activatedAt: now,
          expiresAt: vehicle.auctionEndsAt,
          updatedAt: now,
        };
        return prev.map((a) => (a.id === existing.id ? confirmedAccess! : a));
      }

      confirmedAccess = {
        id: `ACC-${Date.now()}`,
        customerId: currentCustomer.id,
        auctionHouseId: vehicle.auctionHouseId,
        auctionLotId: vehicle.auctionLotId,
        auctionEventId: vehicle.auctionEventId,
        vehicleId,
        paymentTransactionId: transactionRef,
        paymentMethod: 'mpesa',
        feeAmount: vehicle.biddingAccessFeeKes || 2500,
        currency: 'KES',
        paymentStatus: 'COMPLETED',
        accessStatus: 'ACTIVE',
        activatedAt: now,
        expiresAt: vehicle.auctionEndsAt,
        createdAt: now,
        updatedAt: now,
      };
      return [...prev, confirmedAccess];
    });

    logAudit(
      vehicle.auctionLotId,
      'PAYMENT_GATEWAY',
      'autobid_team',
      'ACCESS_PAYMENT_VERIFIED',
      `Payment verified (${transactionRef}). Activated bidding access for Lot #${vehicle.lotNumber} (${vehicle.auctionHouse}). Customer: ${currentCustomer.name}.`
    );

    const newNotif: NotificationItem = {
      id: `NOTIF-${Date.now()}`,
      vehicleId,
      title: `Bidding Access Activated (Lot #${vehicle.lotNumber})`,
      message: `Your payment was verified. You may now place and increase bids on ${vehicle.year} ${vehicle.make} ${vehicle.model} until auction closure without paying again.`,
      timestamp: 'Just now',
      isRead: false,
      type: 'payment_released',
      deepLinkTab: 'auctions',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return {
      success: true,
      access: confirmedAccess,
      message: `Bidding access activated for Lot #${vehicle.lotNumber} (${vehicle.auctionHouse}). You may now place and increase bids until auction closes.`,
    };
  };

  const cancelPendingPayment = (vehicleId: string) => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return;
    setBiddingAccesses((prev) =>
      prev.filter((a) => !(a.vehicleId === vehicleId && a.accessStatus === 'PAYMENT_PENDING'))
    );
  };

  // Place Bid action (With Strict Lot-Specific Bidding Access Validation)
  const placeBid = (
    vehicleId: string,
    amountJpy: number,
    maxBidJpy?: number
  ): { success: boolean; message: string; bidState?: BidState } => {
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return { success: false, message: 'Vehicle not found.', bidState: 'REJECTED' };

    // 1. Authenticated customer check
    const currentCustomer = currentUser
      ? { id: currentUser.id, name: currentUser.fullName }
      : { id: 'CUST-DAVID-8812', name: 'David' };

    // 2. Check lot-specific bidding access entitlement (MANDATORY RULE 3 & 6)
    const access = biddingAccesses.find(
      (a) => a.vehicleId === vehicleId &&
             a.auctionLotId === vehicle.auctionLotId &&
             a.auctionEventId === vehicle.auctionEventId &&
             a.customerId === currentCustomer.id
    );

    if (!access || access.accessStatus !== 'ACTIVE' || access.paymentStatus !== 'COMPLETED') {
      if (access && access.accessStatus === 'PAYMENT_PENDING') {
        return {
          success: false,
          message: 'Payment verification is still pending. Bidding remains locked until confirmation is complete.',
          bidState: 'AWAITING_CONFIRMATION',
        };
      }
      return {
        success: false,
        message: 'Bidding access required. Deposit the bidding fee to participate in this auction.',
        bidState: 'REJECTED',
      };
    }

    // 4. Auction status check
    if (vehicle.auctionStatus === 'ended' || vehicle.auctionStatus === 'won' || vehicle.auctionStatus === 'cancelled') {
      return {
        success: false,
        message: `Bidding is closed for Lot #${vehicle.lotNumber}. Auction status: ${vehicle.auctionStatus.toUpperCase()}.`,
        bidState: 'REJECTED',
      };
    }

    // 5. Permitted increment check
    const minRequiredBid = vehicle.currentBidJpy + vehicle.minIncrementJpy;
    if (amountJpy < minRequiredBid) {
      return {
        success: false,
        message: `Bid must meet minimum permitted increment (+¥${vehicle.minIncrementJpy.toLocaleString()}). Next minimum bid is ¥${minRequiredBid.toLocaleString()}.`,
        bidState: 'REJECTED',
      };
    }

    const rate = 0.88;
    const amountKes = Math.round(amountJpy * rate);

    // Update vehicle floor bid
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, currentBidJpy: amountJpy } : v))
    );

    // Create authoritative bid with source confirmation reference
    const confirmationRef = `USS-ACK-${vehicle.lotNumber}-${Date.now().toString().slice(-6)}`;
    const newBid: BidRecord = {
      id: `BID-${Date.now()}`,
      vehicleId,
      auctionLotId: vehicle.auctionLotId,
      auctionEventId: vehicle.auctionEventId,
      bidderId: currentCustomer.id,
      bidderName: `${currentCustomer.name} (You)`,
      bidderRole: 'customer',
      amountJpy,
      amountKes,
      timestamp: 'Just now',
      isWinning: true,
      status: 'winning',
      bidState: 'ACCEPTED',
      sourceConfirmationRef: confirmationRef,
    };

    setBids((prev) => [
      newBid,
      ...prev.map((b) => (b.vehicleId === vehicleId ? { ...b, isWinning: false, status: 'outbid' as const, bidState: 'OUTBID' as const } : b)),
    ]);

    // Audit log
    logAudit(
      vehicle.auctionLotId,
      currentCustomer.name,
      'customer',
      'OFFICIAL_BID_SUBMITTED',
      `Bid of ¥${amountJpy.toLocaleString()} (KES ${amountKes.toLocaleString()}) confirmed by ${vehicle.auctionHouse} floor engine. Source Ref: ${confirmationRef}`
    );

    // Notification
    const newNotif: NotificationItem = {
      id: `NOTIF-${Date.now()}`,
      vehicleId,
      title: `Bid Accepted: ¥${amountJpy.toLocaleString()}`,
      message: `Your bid on Lot #${vehicle.lotNumber} (${vehicle.year} ${vehicle.make} ${vehicle.model}) was accepted by ${vehicle.auctionHouse}. Ref: ${confirmationRef}`,
      timestamp: 'Just now',
      isRead: false,
      type: 'auction_live',
      deepLinkTab: 'auctions',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return {
      success: true,
      message: `Bid of ¥${amountJpy.toLocaleString()} accepted by ${vehicle.auctionHouse}. Ref: ${confirmationRef}`,
      bidState: 'ACCEPTED',
    };
  };

  // Submit Evidence (Exporter, Shipping, Clearing)
  const submitEvidence = (docData: {
    transactionId: string;
    vehicleId: string;
    phase: TransactionPhase;
    milestoneKey: any;
    documentType: string;
    fileName: string;
    fileSize: string;
    uploaderName: string;
    notes?: string;
  }) => {
    const newDoc: EvidenceDocument = {
      id: `DOC-${Date.now()}`,
      transactionId: docData.transactionId,
      vehicleId: docData.vehicleId,
      phase: docData.phase,
      milestoneKey: docData.milestoneKey,
      documentType: docData.documentType,
      fileName: docData.fileName,
      fileSize: docData.fileSize,
      responsibleParty: role,
      uploaderName: docData.uploaderName,
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      verificationStatus: 'awaiting_verification',
      notes: docData.notes,
    };

    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== docData.transactionId) return tx;
        return {
          ...tx,
          evidenceDocuments: [newDoc, ...tx.evidenceDocuments],
          lastUpdatedAt: new Date().toISOString(),
          recentEventNotice: `New evidence uploaded: ${docData.documentType} by ${docData.uploaderName}. Awaiting AutoBid verification.`,
        };
      })
    );

    // Notify AutoBid team & Customer
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        transactionId: docData.transactionId,
        title: 'Evidence Uploaded for Verification',
        message: `${docData.documentType} uploaded for ${docData.transactionId}. AutoBid verification team has been queued.`,
        timestamp: 'Just now',
        isRead: false,
        type: 'milestone_progress',
        deepLinkTab: 'journey',
      },
      ...prev,
    ]);

    logAudit(
      docData.transactionId,
      docData.uploaderName,
      role,
      'EVIDENCE_SUBMITTED',
      `Submitted ${docData.documentType} (${docData.fileName}) for milestone "${docData.milestoneKey}".`
    );
  };

  // AutoBid Verification of Evidence -> Triggers Milestone & Payment Ledger
  const verifyEvidence = (documentId: string, approved: boolean, reason?: string) => {
    setTransactions((prev) =>
      prev.map((tx) => {
        const docIndex = tx.evidenceDocuments.findIndex((d) => d.id === documentId);
        if (docIndex === -1) return tx;

        const targetDoc = tx.evidenceDocuments[docIndex];
        const updatedDocs = [...tx.evidenceDocuments];

        updatedDocs[docIndex] = {
          ...targetDoc,
          verificationStatus: approved ? 'verified' : 'rejected',
          verifierName: 'AutoBid Senior Escrow Verifier',
          verifiedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
          rejectionReason: approved ? undefined : (reason || 'Document does not meet KRA/NTSA criteria.'),
        };

        if (!approved) {
          logAudit(
            tx.id,
            'AutoBid Senior Verifier',
            'autobid_team',
            'EVIDENCE_REJECTED',
            `Rejected ${targetDoc.documentType}. Reason: ${reason || 'Missing required stamps.'}`
          );
          return {
            ...tx,
            evidenceDocuments: updatedDocs,
            recentEventNotice: `Evidence rejected for ${targetDoc.documentType}: ${reason || 'Please re-upload compliant documentation.'}`,
          };
        }

        // APPROVED WORKFLOW:
        // Update milestone & trigger payment release according to Section 20 & 21
        let updatedStatus = tx.status;
        let updatedMilestones = [...tx.milestones];
        let updatedMasterLedger = [...tx.masterLedger];
        let updatedShippingLedger = [...tx.shippingLedger];
        let updatedClearingLedger = [...tx.clearingLedger];

        // Match milestone
        const mKey = targetDoc.milestoneKey;
        updatedMilestones = updatedMilestones.map((m) =>
          m.key === mKey ||
          (mKey === 'export_docs_verified' && m.key === 'export_inspection') ||
          (mKey === 'export_inspection' && m.key === 'export_inspection') ||
          (mKey === 'vessel_loaded' && m.key === 'shipping') ||
          (mKey === 'shipping' && m.key === 'shipping') ||
          (mKey === 'mombasa_arrived' && m.key === 'mombasa_arrival') ||
          (mKey === 'mombasa_arrival' && m.key === 'mombasa_arrival') ||
          (mKey === 'customs_entry_filed' && m.key === 'kra_clearance') ||
          (mKey === 'duty_paid' && m.key === 'kra_clearance') ||
          (mKey === 'ntsa_port_release' && m.key === 'kra_clearance') ||
          (mKey === 'kra_clearance' && m.key === 'kra_clearance')
            ? { ...m, status: 'completed' as const, completedAt: 'Just now' }
            : m
        );

        if (mKey === 'customs_entry_filed' || mKey === 'kra_clearance') {
          // Clearing agent 20% release
          updatedClearingLedger = updatedClearingLedger.map((c) =>
            c.milestone === 'Customs Entry Filed'
              ? { ...c, state: 'Released' as const, releasedAt: 'Just now' }
              : c
          );
          updatedStatus = 'CUSTOMS_ENTRY_FILED';
        } else if (mKey === 'duty_paid') {
          // Clearing agent 40% release
          updatedClearingLedger = updatedClearingLedger.map((c) =>
            c.milestone === 'Assessment & Duty Payment Completed'
              ? { ...c, state: 'Released' as const, releasedAt: 'Just now' }
              : c
          );
          updatedStatus = 'ASSESSMENT_DUTY_PAID';
        } else if (mKey === 'ntsa_port_release') {
          // Clearing agent final 40%
          updatedClearingLedger = updatedClearingLedger.map((c) =>
            c.milestone === 'NTSA Registration & Port Release'
              ? { ...c, state: 'Released' as const, releasedAt: 'Just now' }
              : c
          );
          updatedStatus = 'NTSA_PORT_RELEASE';
        } else if (mKey === 'export_docs_verified' || mKey === 'export_inspection') {
          // 35% Master release
          updatedMasterLedger = updatedMasterLedger.map((l) =>
            l.stageName.includes('Export Documents') || l.stageName.includes('Stage 3')
              ? { ...l, state: 'Released' as const, releasedAt: 'Just now', releaseReference: `REL-EXP-TX-${Date.now()}` }
              : l
          );
          updatedStatus = 'EXPORT_DOCS_VERIFIED';
        } else if (mKey === 'vessel_loaded' || mKey === 'shipping') {
          // 25% Master release + Shipping agent 30% release
          updatedMasterLedger = updatedMasterLedger.map((l) =>
            l.stageName.includes('Vessel Loaded') || l.stageName.includes('Stage 4')
              ? { ...l, state: 'Released' as const, releasedAt: 'Just now', releaseReference: `REL-VESSEL-TX-${Date.now()}` }
              : l
          );
          updatedStatus = 'VESSEL_LOADED';
        } else if (mKey === 'delivered' || mKey === 'delivery' || mKey === 'holdback_released') {
          // Final 5% holdback release triggered strictly by Admin after verifying delivery evidence
          updatedMasterLedger = updatedMasterLedger.map((l) =>
            l.stageName.includes('Stage 6') || l.stageName.includes('Delivery')
              ? { ...l, state: 'Released' as const, releasedAt: 'Just now', releaseReference: `REL-HOLDBACK-${Date.now()}` }
              : l
          );
          updatedStatus = 'TRANSACTION_COMPLETE';
        }

        logAudit(
          tx.id,
          'AutoBid Senior Escrow Verifier',
          'autobid_team',
          'EVIDENCE_VERIFIED_PAYMENT_RELEASED',
          `Verified ${targetDoc.documentType}. Milestone "${mKey}" marked completed. Payout release authorized to ledger.`
        );

        return {
          ...tx,
          status: updatedStatus,
          evidenceDocuments: updatedDocs,
          milestones: updatedMilestones,
          masterLedger: updatedMasterLedger,
          shippingLedger: updatedShippingLedger,
          clearingLedger: updatedClearingLedger,
          lastUpdatedAt: new Date().toISOString(),
          recentEventNotice: `Document ${targetDoc.documentType} verified by AutoBid. Milestone completed and funds authorized.`,
        };
      })
    );

    // Notify customer
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: approved ? 'Milestone Verified & Funds Released' : 'Document Action Required',
        message: approved
          ? 'AutoBid team has verified your import documentation. Milestone progressed.'
          : `Evidence rejected: ${reason}`,
        timestamp: 'Just now',
        isRead: false,
        type: approved ? 'milestone_progress' : 'action_required',
        deepLinkTab: 'journey',
      },
      ...prev,
    ]);
  };

  // Confirm Customer Delivery -> Records delivery confirmation ONLY; funds stay controlled by Admin + verified evidence
  const confirmCustomerDelivery = (transactionId: string) => {
    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== transactionId) return tx;

        const updatedMaster = tx.masterLedger.map((m) =>
          m.stageName.includes('Stage 6') && m.state !== 'Released'
            ? { ...m, state: 'Milestone Verified' as const }
            : m
        );

        const updatedMilestones = tx.milestones.map((m) =>
          m.key === 'delivered' || m.key === 'delivery'
            ? { ...m, status: 'completed' as const, completedAt: 'Just now' }
            : m
        );

        return {
          ...tx,
          status: 'DELIVERED',
          currentPhase: 'delivery',
          masterLedger: updatedMaster,
          milestones: updatedMilestones,
          recentEventNotice: 'Delivery confirmed by customer. Final 5% holdback is queued for AutoBid Admin release upon evidence verification.',
        };
      })
    );

    logAudit(
      transactionId,
      currentUser?.fullName || 'Customer',
      'customer',
      'DELIVERY_CONFIRMED',
      'Customer confirmed physical vehicle receipt. Final payout queued for Admin authorization and verified evidence check.'
    );

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        transactionId,
        title: 'Delivery Receipt Confirmed',
        message: 'Thank you for confirming vehicle handover. AutoBid Admin will verify final delivery evidence before releasing the remaining escrow.',
        timestamp: 'Just now',
        isRead: false,
        type: 'milestone_progress',
        deepLinkTab: 'journey',
      },
      ...prev,
    ]);
  };

  // Admin-only final holdback payout authorization (requires confirmed delivery & verified evidence)
  const adminReleaseFinalHoldback = (transactionId: string) => {
    if (currentUser?.role !== 'ADMIN' && role !== 'autobid_team') {
      return;
    }

    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== transactionId) return tx;
        const hasVerifiedEvidence = tx.evidenceDocuments.some(
          (d) => d.verificationStatus === 'verified' || d.verificationStatus === 'Verified'
        );
        if (!hasVerifiedEvidence) return tx;

        const updatedMaster = tx.masterLedger.map((m) =>
          m.stageName.includes('Stage 6') || m.stageName.includes('Delivery')
            ? { ...m, state: 'Released' as const, releasedAt: 'Just now', releaseReference: `REL-HOLDBACK-${Date.now()}` }
            : m
        );

        return {
          ...tx,
          status: 'TRANSACTION_COMPLETE',
          currentPhase: 'delivery',
          masterLedger: updatedMaster,
          recentEventNotice: 'AutoBid Admin authorized final 5% holdback payout after verifying delivery & evidence.',
        };
      })
    );

    logAudit(
      transactionId,
      currentUser?.fullName || 'AutoBid Admin',
      'autobid_team',
      'ADMIN_FINAL_HOLDBACK_RELEASED',
      'Admin authorized final 5% holdback payout after verifying delivery confirmation and uploaded evidence.'
    );
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  const recordLocationCustodyMovement = (
    transactionId: string,
    eventData: {
      locationName: string;
      locationType: PhysicalLocationType;
      country: string;
      cityOrPort: string;
      facilityName?: string;
      coordinates?: { lat: number; lng: number };
      custodian: string;
      custodianType: CustodianType;
      reportingParty: string;
      reportingRole: Role;
      reliability: LocationReliability;
      supportingEvidenceRef?: string;
      notes?: string;
    }
  ) => {
    const nowIso = new Date().toISOString();
    const displayTime = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(new Date());

    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== transactionId) return tx;

        const previousLocationName = tx.currentPhysicalLocation?.locationName || undefined;

        const newEvent: LocationCustodyEvent = {
          id: `LOC-${Date.now()}`,
          transactionId,
          vehicleId: tx.vehicle.id,
          locationName: eventData.locationName,
          locationType: eventData.locationType,
          country: eventData.country,
          cityOrPort: eventData.cityOrPort,
          facilityName: eventData.facilityName,
          coordinates: eventData.coordinates,
          previousLocationName,
          custodian: eventData.custodian,
          custodianType: eventData.custodianType,
          reportingParty: eventData.reportingParty,
          reportingRole: eventData.reportingRole,
          timestamp: nowIso,
          displayTime,
          reliability: eventData.reliability,
          supportingEvidenceRef: eventData.supportingEvidenceRef,
          notes: eventData.notes,
        };

        const updatedCurrent = {
          locationName: eventData.locationName,
          locationType: eventData.locationType,
          country: eventData.country,
          cityOrPort: eventData.cityOrPort,
          facilityName: eventData.facilityName,
          coordinates: eventData.coordinates,
          custodian: eventData.custodian,
          custodianType: eventData.custodianType,
          lastConfirmedAt: displayTime,
          reliability: eventData.reliability,
          supportingEvidenceRef: eventData.supportingEvidenceRef,
          notes: eventData.notes,
        };

        return {
          ...tx,
          currentPhysicalLocation: updatedCurrent,
          locationHistory: [newEvent, ...(tx.locationHistory || [])],
          lastUpdatedAt: nowIso,
        };
      })
    );

    logAudit(
      transactionId,
      eventData.reportingParty,
      eventData.reportingRole,
      'LOCATION_CUSTODY_UPDATE',
      `Physical location moved to ${eventData.locationName} (${eventData.cityOrPort}). Custodian: ${eventData.custodian} [Reliability: ${eventData.reliability}]. Evidence: ${eventData.supportingEvidenceRef || 'Direct Report'}`
    );

    setNotifications((prev) => [
      {
        id: `NOTIF-LOC-${Date.now()}`,
        transactionId,
        title: 'Location & Custody Handoff Recorded',
        message: `Vehicle is now physically at ${eventData.locationName}. Custody: ${eventData.custodian}.`,
        timestamp: 'Just now',
        isRead: false,
        type: 'milestone_progress',
        deepLinkTab: 'journey',
      },
      ...prev,
    ]);
  };

  return (
    <TransactionContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        loginUser,
        registerUser,
        logoutUser,
        showOnboarding,
        completeGuestOnboarding,
        completeAccountOnboarding,
        resetOnboarding,
        refreshUserProfile,
        updateUserProfile,
        submitUserKyc,
        role,
        setRole,
        customerTab,
        setCustomerTab,
        vehicles,
        transactions,
        activeTransactionId,
        setActiveTransactionId,
        activeTransaction,
        selectedVehicleId,
        openVehicleDetail,
        closeVehicleDetail,
        bids,
        notifications,
        unreadNotificationCount,
        auditLogs,
        lastMeaningfulState,
        biddingAccesses,
        getBiddingAccess,
        initiateBiddingAccessPayment,
        confirmBiddingAccessPayment,
        cancelPendingPayment,
        toggleWatchlist,
        placeBid,
        submitEvidence,
        verifyEvidence,
        confirmCustomerDelivery,
        adminReleaseFinalHoldback,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        recordLocationCustodyMovement,
        liveCountdownSeconds,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransaction = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransaction must be used within a TransactionProvider');
  }
  return context;
};
