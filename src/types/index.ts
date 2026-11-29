export type Role = 
  | 'customer' 
  | 'auction_room' 
  | 'exporter' 
  | 'shipping_agent' 
  | 'clearing_agent' 
  | 'autobid_team';

export type CustomerTab = 'explore' | 'auctions' | 'my_autobid' | 'journey' | 'account';

export type TransactionPhase = 
  | 'bid' 
  | 'won_purchase' 
  | 'export_inspection' 
  | 'shipping' 
  | 'mombasa_arrival' 
  | 'kra_clearance' 
  | 'delivery'
  | 'discover' 
  | 'won_commit' 
  | 'export' 
  | 'mombasa_clearance';

export type MasterTransactionStatus =
  | 'DISCOVERED'
  | 'BID_ACTIVE'
  | 'BID_WON'
  | 'COMMITMENT_PENDING'
  | 'COMMITMENT_PAID'
  | 'EXPORT_IN_PROGRESS'
  | 'EXPORT_DOCS_VERIFIED'
  | 'SHIPPING_BOOKED'
  | 'BILL_OF_LADING_ISSUED'
  | 'VESSEL_LOADED'
  | 'VESSEL_IN_TRANSIT'
  | 'MOMBASA_ARRIVED'
  | 'CUSTOMS_ENTRY_FILED'
  | 'ASSESSMENT_DUTY_PAID'
  | 'NTSA_PORT_RELEASE'
  | 'DELIVERY_DISPATCHED'
  | 'DELIVERED'
  | 'HOLDBACK_RELEASED'
  | 'TRANSACTION_COMPLETE';

export type MilestoneKey = 
  | 'bid'
  | 'won_purchase'
  | 'export_inspection'
  | 'shipping'
  | 'mombasa_arrival'
  | 'kra_clearance'
  | 'delivery'
  | 'won_commit'
  | 'export_docs_verified'
  | 'shipping_booked'
  | 'bill_of_lading_issued'
  | 'vessel_loaded'
  | 'mombasa_arrived'
  | 'customs_entry_filed'
  | 'duty_paid'
  | 'ntsa_port_release'
  | 'delivered'
  | 'holdback_released';

export type PaymentState = 
  | 'Awaiting Payment'
  | 'Payment Processing'
  | 'Received & Protected'
  | 'Milestone Verified'
  | 'Release Authorised'
  | 'Released'
  | 'Awaiting Evidence'
  | 'On Hold'
  | 'Refund Processing'
  | 'Refunded'
  | 'Pending'
  | 'Protected'
  | 'Evidence Submitted'
  | 'Under Verification'
  | 'Approved'
  | 'Rejected'
  | 'Held'
  | 'Disputed';


export type AccessStatus = 'LOCKED' | 'PAYMENT_PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type AccessPaymentStatus = 'UNPAID' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type BidState = 'DRAFT' | 'SUBMITTING' | 'ACCEPTED' | 'REJECTED' | 'OUTBID' | 'WON' | 'LOST' | 'AWAITING_CONFIRMATION';

export interface AuctionBiddingAccess {
  id: string;
  customerId: string;
  auctionHouseId: string;
  auctionLotId: string;
  auctionEventId: string;
  vehicleId: string;
  paymentTransactionId?: string;
  paymentMethod?: 'mpesa' | 'card';
  feeAmount: number; // e.g. 2500
  currency: string;  // 'KES'
  paymentStatus: AccessPaymentStatus;
  accessStatus: AccessStatus;
  activatedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingOptionQuote {
  method: 'roro' | 'fcl' | 'shared_container';
  name: string;
  tagline: string;
  transitDays: string;
  freightCostUsd: number;
  freightCostKes: number;
  estimatedTotalLandedKes: number;
  description: string;
  isRecommended?: boolean;
}

export interface VehicleDefect {
  component: string;
  severity: 'Minor' | 'Moderate' | 'Good';
  description: string;
  location: string;
}

export interface VehicleInspectionData {
  overallGrade: string;
  interiorGrade: string;
  exteriorGrade: string;
  accidentHistory: 'None' | 'Minor Repaired' | 'Salvage';
  floodDamage: boolean;
  odometerCertified: boolean;
  certifyingBody: string;
  tyreTreadRemainingPercent: number;
  engineSound: 'Normal' | 'Noise' | 'Check Needed';
  transmissionSmoothness: 'Smooth' | 'Delayed' | 'Slip';
  knownDefects: VehicleDefect[];
  inspectorNotes: string;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  grade: string;
  mileageKm: number;
  engineCc: number;
  fuelType: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  transmission: 'Automatic' | 'Manual';
  chassisVin: string;
  exteriorColor: string;
  auctionHouse: string;
  auctionHouseId: string; // stable ID, e.g. "AH-USS-TOKYO"
  auctionSource: string; // e.g. "USS Tokyo", "TAA Chubu"
  auctionLocation: string; // e.g. "Tokyo, Japan"
  auctionDate: string;
  lotNumber: string;
  auctionLotId: string; // stable ID, e.g. "LOT-50284"
  auctionEventId: string; // stable event ID, e.g. "EVT-USS-TYO-20260929"
  startingBidJpy: number;
  currentBidJpy: number;
  minIncrementJpy: number;
  buyNowJpy?: number;
  estimatedPurchaseCostKes: number;
  estimatedLandedCostKes: number;
  conditionScore: string; // e.g. "4.5 / 5.0"
  imageUrl: string;
  additionalImages?: string[];
  auctionStatus: 'upcoming' | 'live' | 'ended' | 'won' | 'cancelled';
  auctionEndsAt?: string; // ISO string
  isWatched?: boolean;
  biddingAccessFeeKes: number; // configurable fee, default 2500
  inspectionData?: VehicleInspectionData;
  shippingOptions?: ShippingOptionQuote[];
}

export interface BidRecord {
  id: string;
  vehicleId: string;
  auctionLotId?: string;
  auctionEventId?: string;
  bidderId: string;
  bidderName: string;
  bidderRole: 'customer' | 'autobid_proxy' | 'external_bidder';
  amountJpy: number;
  amountKes: number;
  timestamp: string;
  isWinning: boolean;
  status: 'active' | 'outbid' | 'winning' | 'won' | 'lost';
  bidState?: BidState;
  sourceConfirmationRef?: string;
}

export type DocumentCategory = 
  | 'auction_purchase' 
  | 'export_documentation' 
  | 'shipping_shipment' 
  | 'mombasa_arrival' 
  | 'customs_registration' 
  | 'delivery_handover';

export type DocumentStatus = 
  | 'Awaiting Submission' 
  | 'Submitted' 
  | 'Under Verification' 
  | 'Verified' 
  | 'Rejected' 
  | 'Superseded'
  | 'awaiting_verification'
  | 'verified'
  | 'rejected';

export interface DocumentVersion {
  version: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  uploaderName: string;
  status: DocumentStatus;
  fileIntegrityHash: string;
  notes?: string;
  rejectionReason?: string;
}

export interface EvidenceDocument {
  id: string;
  transactionId: string;
  vehicleId: string;
  category?: DocumentCategory;
  categoryTitle?: string;
  documentName?: string;
  documentType: string;
  referenceNumber?: string;
  issuingParty?: string;
  submissionDate?: string;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  responsibleParty: Role;
  uploaderName: string;
  uploadedAt: string;
  verificationStatus: DocumentStatus;
  verifierName?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  supportedMilestone?: string;
  relatedPaymentMilestone?: string;
  fileIntegrityHash?: string;
  version?: string;
  versions?: DocumentVersion[];
  notes?: string;
  phase?: TransactionPhase;
  milestoneKey?: MilestoneKey;
}

export interface PaymentLedgerEntry {
  id: string;
  transactionId: string;
  vehicleId: string;
  stageName: string;
  allocationPercentage: number;
  amountKes: number;
  amountJpy: number;
  state: PaymentState;
  payer: string;
  beneficiary: string;
  purpose?: string;
  receivedAt?: string;
  verifiedAt?: string;
  releaseAuthorizedAt?: string;
  releasedAt?: string;
  escrowAccountRef?: string;
  releaseCondition?: string;
  evidenceRefId?: string;
  releaseReference?: string;
  notes?: string;
}

export interface ShippingLedgerEntry {
  id: string;
  transactionId: string;
  milestone: 'Booking Confirmed' | 'Bill of Lading Issued' | 'Vessel Loaded' | 'Arrival at Destination';
  payoutPercentage: number; // 10%, 30%, 30%, 30%
  amountKes: number;
  state: PaymentState;
  releasedAt?: string;
  evidenceRefId?: string;
}

export interface ClearingLedgerEntry {
  id: string;
  transactionId: string;
  milestone: 'Customs Entry Filed' | 'Assessment & Duty Payment Completed' | 'NTSA Registration & Port Release';
  payoutPercentage: number; // 20%, 40%, 40%
  amountKes: number;
  state: PaymentState;
  releasedAt?: string;
  evidenceRefId?: string;
}

export interface TransactionMilestone {
  key: MilestoneKey;
  title: string;
  phase: TransactionPhase;
  responsibleRole: Role;
  responsiblePartyName: string;
  status: 'completed' | 'in_progress' | 'pending' | 'blocked';
  completedAt?: string;
  targetEta?: string;
  requiredEvidenceTypes: string[];
  associatedPaymentRelease?: string;
  notes?: string;
}

export interface VehicleTransaction {
  id: string; // e.g. "TX-2026-8812"
  vehicle: Vehicle;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryCity: string;
  status: MasterTransactionStatus;
  currentPhase: TransactionPhase;
  activeResponsibleParty: Role;
  createdAt: string;
  lastUpdatedAt: string;
  winningBidJpy: number;
  totalAgreedLandedCostKes: number;
  currencyExchangeRateJpyKes: number;
  
  // Specific Operational Details
  exporterName?: string;
  shippingLine?: string;
  vesselName?: string;
  voyageNumber?: string;
  billOfLadingNumber?: string;
  containerNumber?: string;
  portOfLoading?: string;
  destinationPort?: string;
  clearingAgentName?: string;
  customsEntryNumber?: string;
  ntsaRegistrationNumber?: string;
  deliveryDriverName?: string;
  deliveryDriverPhone?: string;

  // Associated collections
  milestones: TransactionMilestone[];
  evidenceDocuments: EvidenceDocument[];
  masterLedger: PaymentLedgerEntry[];
  shippingLedger: ShippingLedgerEntry[];
  clearingLedger: ClearingLedgerEntry[];

  // Physical Location & Custody Tracking (Independent of 7-stage progress)
  currentPhysicalLocation: CurrentPhysicalLocation;
  locationHistory: LocationCustodyEvent[];

  // Intelligent continuity flags
  requiresCustomerAction?: boolean;
  customerActionType?: 'PAYMENT_COMMITMENT' | 'KYC_SUBMISSION' | 'CONFIRM_DELIVERY' | 'CONFIRM_CUSTOMS_FEE';
  customerActionDeadline?: string;
  recentEventNotice?: string;
}

// -------------------------------------------------------------
// Physical Location & Custody Tracking Models
// -------------------------------------------------------------
export type PhysicalLocationType =
  | 'auction_yard'
  | 'exporter_holding_yard'
  | 'inspection_facility'
  | 'overseas_port'
  | 'vessel_at_sea'
  | 'port_of_mombasa'
  | 'customs_controlled_facility'
  | 'inland_transport'
  | 'final_delivery';

export type LocationReliability = 'VERIFIED' | 'LAST_KNOWN' | 'ESTIMATED' | 'UNAVAILABLE';

export type CustodianType =
  | 'auction_operator'
  | 'exporter'
  | 'inspection_agency'
  | 'shipping_line'
  | 'port_authority'
  | 'terminal_operator'
  | 'cfs_operator'
  | 'transporter'
  | 'clearing_agent'
  | 'customer'
  | 'autobid_custody';

export interface LocationCoordinates {
  lat: number;
  lng: number;
}

export interface LocationCustodyEvent {
  id: string;
  transactionId: string;
  vehicleId: string;
  locationName: string;
  locationType: PhysicalLocationType;
  country: string;
  cityOrPort: string;
  facilityName?: string;
  coordinates?: LocationCoordinates;
  previousLocationName?: string;
  custodian: string;
  custodianType: CustodianType;
  reportingParty: string;
  reportingRole: Role;
  timestamp: string; // ISO string
  displayTime: string; // Formatted e.g. "03 Nov 2026, 08:30 EAT"
  reliability: LocationReliability;
  supportingEvidenceRef?: string;
  notes?: string;
}

export interface CurrentPhysicalLocation {
  locationName: string;
  locationType: PhysicalLocationType;
  country: string;
  cityOrPort: string;
  facilityName?: string;
  coordinates?: LocationCoordinates;
  custodian: string;
  custodianType: CustodianType;
  lastConfirmedAt: string;
  reliability: LocationReliability;
  supportingEvidenceRef?: string;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  transactionId?: string;
  vehicleId?: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'action_required' | 'milestone_progress' | 'payment_released' | 'outbid' | 'auction_live';
  deepLinkTab?: CustomerTab;
}

export interface AuditLogEntry {
  id: string;
  transactionId: string;
  user: string;
  role: Role;
  action: string;
  previousState?: string;
  newState?: string;
  timestamp: string;
  details: string;
}
