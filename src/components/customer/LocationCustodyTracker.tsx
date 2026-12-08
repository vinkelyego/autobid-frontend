import React, { useState } from 'react';
import { VehicleTransaction, LocationReliability, PhysicalLocationType } from '../../types';
import { useTransaction } from '../../context/TransactionContext';
import {
  MapPin,
  ShieldCheck,
  UserCheck,
  Building,
  Clock,
  Compass,
  FileCheck,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Radio,
  PlusCircle,
  HelpCircle,
  Info,
} from 'lucide-react';
import { LocationHistoryModal } from './LocationHistoryModal';

interface LocationCustodyTrackerProps {
  transaction: VehicleTransaction;
}

export const LocationCustodyTracker: React.FC<LocationCustodyTrackerProps> = ({ transaction }) => {
  const { role } = useTransaction();
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showLogMovementModal, setShowLogMovementModal] = useState(false);

  const canLogMovement = role === 'shipping_agent' || role === 'autobid_team';
  const loc = transaction.currentPhysicalLocation;
  const history = transaction.locationHistory || [];

  // Helper formatting for location type badge
  const getLocationTypeLabel = (type: PhysicalLocationType) => {
    switch (type) {
      case 'auction_yard':
        return 'Auction Yard';
      case 'exporter_holding_yard':
        return 'Exporter Holding Yard';
      case 'inspection_facility':
        return 'Inspection Facility';
      case 'overseas_port':
        return 'Overseas Port Terminal';
      case 'vessel_at_sea':
        return 'Vessel at Sea';
      case 'port_of_mombasa':
        return 'Port of Mombasa';
      case 'customs_controlled_facility':
        return 'Customs-Controlled Facility (CFS)';
      case 'inland_transport':
        return 'Inland Transport Vehicle';
      case 'final_delivery':
        return 'Final Delivery Location';
      default:
        return 'Operational Site';
    }
  };

  // Reliability styling tokens matching designated palette
  const getReliabilityBadge = (rel: LocationReliability) => {
    switch (rel) {
      case 'VERIFIED':
        return {
          label: 'VERIFIED',
          bg: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
          dot: 'bg-[#16A34A]',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />,
          desc: 'Confirmed through official manifest / port gate pass evidence',
        };
      case 'LAST_KNOWN':
        return {
          label: 'LAST KNOWN',
          bg: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30',
          dot: 'bg-[#F59E0B]',
          icon: <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />,
          desc: 'Most recent confirmed location record (not real-time stream)',
        };
      case 'ESTIMATED':
        return {
          label: 'ESTIMATED',
          bg: 'bg-[#1677FF]/10 text-[#1677FF] border-[#1677FF]/30',
          dot: 'bg-[#1677FF]',
          icon: <Compass className="w-3.5 h-3.5 text-[#1677FF]" />,
          desc: 'Inferred or predicted route waypoint',
        };
      case 'UNAVAILABLE':
      default:
        return {
          label: 'UNAVAILABLE',
          bg: 'bg-slate-800 text-[#64748B] border-slate-700',
          dot: 'bg-[#64748B]',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-[#64748B]" />,
          desc: 'No verified tracking telemetry received yet',
        };
    }
  };

  const reliabilityConfig = getReliabilityBadge(loc?.reliability || 'UNAVAILABLE');

  return (
    <div className="mt-4 pt-4 border-t border-slate-200/90">
      
      {/* Principle Banner: Four Distinct Operational Pillars */}
      <div className="bg-[#0B1F33] text-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#1E3A5F]">
        
        {/* Top Header of the Tracker Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-700/70">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#00A6A6]/20 text-[#00A6A6] border border-[#00A6A6]/30">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                  Physical Location & Custody Status
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-[11px] font-mono text-slate-400">
                  {history.length} Confirmed Movement{history.length === 1 ? '' : 's'}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                Independent physical custody ledger linked to Transaction <span className="font-mono text-[#00A6A6] font-bold">{transaction.id}</span>
              </p>
            </div>
          </div>

          {/* Reliability Tag */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${reliabilityConfig.bg}`}
              title={reliabilityConfig.desc}
            >
              <span className={`w-2 h-2 rounded-full ${reliabilityConfig.dot} animate-pulse`} />
              {reliabilityConfig.icon}
              <span>{reliabilityConfig.label}</span>
            </div>
          </div>
        </div>

        {/* 4 Distinct Entities Grid (Journey Phase vs Physical Location vs Custodian vs Responsible Party) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-3.5">
          
          {/* Entity 1: Current Physical Location (Where the vehicle is) */}
          <div className="bg-[#132A42] p-3 rounded-xl border border-[#23456C] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#00A6A6] flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  1. Physical Location
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#00A6A6]/10 text-[#00A6A6] font-medium">
                  {loc ? getLocationTypeLabel(loc.locationType) : 'Pending'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5 leading-snug">
                {loc?.locationName || 'Awaiting Port / Yard Telemetry'}
              </h4>
              <p className="text-[11px] text-slate-300 mt-1">
                {loc?.cityOrPort ? `${loc.cityOrPort}, ${loc.country}` : 'Location staging in progress'}
              </p>
              {loc?.facilityName && (
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                  {loc.facilityName}
                </p>
              )}
            </div>

            {loc?.coordinates && (
              <div className="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Coordinates:</span>
                <span className="text-[#00A6A6] font-bold">{loc.coordinates.lat.toFixed(4)}°, {loc.coordinates.lng.toFixed(4)}°</span>
              </div>
            )}
          </div>

          {/* Entity 2: Current Custodian (Who holds/controls the car physically) */}
          <div className="bg-[#132A42] p-3 rounded-xl border border-[#23456C] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1677FF] flex items-center gap-1">
                  <Building className="w-3 h-3" />
                  2. Current Custodian
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#1677FF]/15 text-[#1677FF] font-medium capitalize">
                  {loc?.custodianType?.replace('_', ' ') || 'Physical Holder'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5 leading-snug">
                {loc?.custodian || 'AutoBid Bonded Escrow'}
              </h4>
              <p className="text-[11px] text-slate-300 mt-1">
                Holding or physically storing the consignment
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-700/60 text-[10px] text-slate-400 flex items-center justify-between">
              <span>Handoff Proof:</span>
              <span className="text-[#16A34A] font-medium truncate max-w-[130px]" title={loc?.supportingEvidenceRef}>
                {loc?.supportingEvidenceRef ? 'Evidence Attached ✓' : 'Direct Dispatch'}
              </span>
            </div>
          </div>

          {/* Entity 3: Responsible Party (Who must take next action) */}
          <div className="bg-[#132A42] p-3 rounded-xl border border-[#23456C] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  3. Responsible Party
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#F59E0B]/15 text-[#F59E0B] font-medium capitalize">
                  {transaction.activeResponsibleParty.replace('_', ' ')}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5 leading-snug">
                {transaction.activeResponsibleParty === 'clearing_agent'
                  ? transaction.clearingAgentName || 'Clearing Agent'
                  : transaction.activeResponsibleParty === 'shipping_agent'
                  ? transaction.shippingLine || 'Shipping Line'
                  : transaction.activeResponsibleParty === 'exporter'
                  ? transaction.exporterName || 'Exporter Desk'
                  : transaction.activeResponsibleParty === 'customer'
                  ? transaction.customerName
                  : 'AutoBid Operations'}
              </h4>
              <p className="text-[11px] text-slate-300 mt-1">
                Accountable for executing the next operational action
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-700/60 text-[10px] text-[#F59E0B] font-medium flex items-center justify-between">
              <span>Action Focus:</span>
              <span className="truncate max-w-[140px]">
                {transaction.currentPhase === 'kra_clearance'
                  ? 'Customs Assessment & Duty'
                  : transaction.currentPhase === 'shipping'
                  ? 'Vessel Ro-Ro Transit'
                  : transaction.currentPhase === 'mombasa_arrival'
                  ? 'Port Berth In & Discharge'
                  : transaction.currentPhase === 'delivery'
                  ? 'Doorstep Handover'
                  : 'Staging & Verification'}
              </span>
            </div>
          </div>

          {/* Entity 4: Destination & Last Confirmed Timestamp */}
          <div className="bg-[#132A42] p-3 rounded-xl border border-[#23456C] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A] flex items-center gap-1">
                  <Compass className="w-3 h-3" />
                  4. Final Destination
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#16A34A]/15 text-[#16A34A] font-medium">
                  Delivery Target
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5 leading-snug truncate" title={transaction.deliveryCity}>
                {transaction.deliveryCity}
              </h4>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-300 mt-1">
                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Last confirmed:</span>
              </div>
              <p className="text-[11px] font-mono text-[#00A6A6] mt-0.5 font-bold">
                {loc?.lastConfirmedAt || 'Real-time sync'}
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
              <span>Telemetry:</span>
              <span className="text-slate-300 font-mono">GPS/Gate Sync</span>
            </div>
          </div>

        </div>

        {/* Action Strip: Expand Location History & View Interactive Map */}
        <div className="mt-4 pt-3.5 border-t border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Info className="w-4 h-4 text-[#00A6A6] shrink-0" />
            <span className="leading-tight text-[11px] sm:text-xs text-slate-300">
              <strong>Core Separation Principle:</strong> The 7 stages track transaction progress; physical location records where the vehicle is; custody records who holds it; responsibility identifies who must act next.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Vessel/Movement Logging strictly restricted to Shipper (shipping_agent) & Admin */}
            {canLogMovement && (
              <button
                onClick={() => setShowLogMovementModal(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors flex items-center gap-1.5"
                title="Log a new confirmed vessel movement or custodian transfer"
              >
                <PlusCircle className="w-3.5 h-3.5 text-[#00A6A6]" />
                <span>Log Movement</span>
              </button>
            )}

            {/* Primary Customer Trigger: View History & Map (Electric Blue #1677FF) */}
            <button
              onClick={() => setShowHistoryModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#125ecc] text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm hover:shadow"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse text-white" />
              <span>Location History & Map</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* Expandable Location History & Interactive Map Modal */}
      {showHistoryModal && (
        <LocationHistoryModal
          transaction={transaction}
          onClose={() => setShowHistoryModal(false)}
          canLogMovement={canLogMovement}
          onOpenLogMovement={() => {
            if (!canLogMovement) return;
            setShowHistoryModal(false);
            setShowLogMovementModal(true);
          }}
        />
      )}

      {/* Log New Movement / Custody Handoff Modal (Shipper & Admin only) */}
      {showLogMovementModal && canLogMovement && (
        <LogMovementModal
          transaction={transaction}
          onClose={() => setShowLogMovementModal(false)}
        />
      )}

    </div>
  );
};

// Mini-Modal to record a verified movement or custody handoff
interface LogMovementModalProps {
  transaction: VehicleTransaction;
  onClose: () => void;
}

const LogMovementModal: React.FC<LogMovementModalProps> = ({ transaction, onClose }) => {
  const { recordLocationCustodyMovement, role } = useTransaction();

  const [locationName, setLocationName] = useState('');
  const [locationType, setLocationType] = useState<PhysicalLocationType>('port_of_mombasa');
  const [country, setCountry] = useState('Kenya');
  const [cityOrPort, setCityOrPort] = useState('Mombasa');
  const [facilityName, setFacilityName] = useState('');
  const [custodian, setCustodian] = useState('');
  const [custodianType, setCustodianType] = useState<any>('terminal_operator');
  const [reliability, setReliability] = useState<LocationReliability>('VERIFIED');
  const [supportingEvidenceRef, setSupportingEvidenceRef] = useState('');
  const [notes, setNotes] = useState('');
  const [lat, setLat] = useState<string>('-4.0622');
  const [lng, setLng] = useState<string>('39.6483');

  // Presets for quick operational testing
  const handlePresetSelect = (preset: 'mombasa' | 'cfs' | 'carrier' | 'nairobi') => {
    if (preset === 'mombasa') {
      setLocationName('Port of Mombasa, Berth 1 Ro-Ro Terminal');
      setLocationType('port_of_mombasa');
      setCountry('Kenya');
      setCityOrPort('Mombasa');
      setFacilityName('Kilindini Harbour Berth 1 Bay C');
      setCustodian('Kenya Ports Authority (KPA)');
      setCustodianType('port_authority');
      setReliability('VERIFIED');
      setSupportingEvidenceRef('KPA Port Gate In Ticket #KPA-GI-9921');
      setLat('-4.0622');
      setLng('39.6483');
      setNotes('Vehicle safely berthed and staged under KPA terminal custody.');
    } else if (preset === 'cfs') {
      setLocationName('Focus CFS Bonded Customs Depot');
      setLocationType('customs_controlled_facility');
      setCountry('Kenya');
      setCityOrPort('Mombasa (Shimanzi)');
      setFacilityName('Focus CFS Yard 3 Inspection Bay');
      setCustodian('Focus Container Freight Station (CFS)');
      setCustodianType('cfs_operator');
      setReliability('VERIFIED');
      setSupportingEvidenceRef('KRA Customs Movement Order #C17B-MOV-8812');
      setLat('-4.0489');
      setLng('39.6612');
      setNotes('Overland bonded shunt transfer completed. Car stored under customs lock.');
    } else if (preset === 'carrier') {
      setLocationName('Express Transporter Car Carrier #KBZ-891A');
      setLocationType('inland_transport');
      setCountry('Kenya');
      setCityOrPort('Mombasa - Nairobi Highway (Voi)');
      setFacilityName('En Route Transit on Carrier Deck 2');
      setCustodian('Simba Overland Car Hauliers Ltd');
      setCustodianType('transporter');
      setReliability('VERIFIED');
      setSupportingEvidenceRef('Haulier Waybill #SOH-2026-4410');
      setLat('-3.3967');
      setLng('38.5562');
      setNotes('En route to Nairobi under comprehensive carrier transit insurance.');
    } else if (preset === 'nairobi') {
      setLocationName('AutoBid Delivery Hub & Valet Depot, Westlands');
      setLocationType('final_delivery');
      setCountry('Kenya');
      setCityOrPort('Nairobi');
      setFacilityName('AutoBid Westlands Handover Suite');
      setCustodian('AutoBid Customer Handover Specialist');
      setCustodianType('autobid_custody');
      setReliability('VERIFIED');
      setSupportingEvidenceRef('NTSA Plate Log #KDF-991L');
      setLat('-1.2673');
      setLng('36.8048');
      setNotes('Vehicle detailed, KRA plates fitted, ready for customer handover.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim() || !custodian.trim()) return;

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    recordLocationCustodyMovement(transaction.id, {
      locationName,
      locationType,
      country,
      cityOrPort,
      facilityName: facilityName.trim() || undefined,
      coordinates: !isNaN(parsedLat) && !isNaN(parsedLng) ? { lat: parsedLat, lng: parsedLng } : undefined,
      custodian,
      custodianType,
      reportingParty: role === 'clearing_agent' ? 'Clearing Agent Field Desk' : 'AutoBid Operations System',
      reportingRole: role,
      reliability,
      supportingEvidenceRef: supportingEvidenceRef.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-[#0B1F33]">
              Record Physical Movement & Custody Handoff
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Logs a new verified movement for {transaction.vehicle.year} {transaction.vehicle.model} ({transaction.id})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 rounded-md"
          >
            ✕
          </button>
        </div>

        {/* Operational Quick Presets */}
        <div className="px-5 pt-3 pb-1 bg-slate-50 border-b border-slate-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block mb-1.5">
            Quick Simulation Presets:
          </span>
          <div className="flex flex-wrap gap-1.5 pb-2">
            <button
              type="button"
              onClick={() => handlePresetSelect('mombasa')}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white hover:bg-blue-50 hover:text-[#1677FF] border border-slate-200 transition-colors"
            >
              Mombasa Port Berth 1
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect('cfs')}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white hover:bg-blue-50 hover:text-[#1677FF] border border-slate-200 transition-colors"
            >
              Mombasa Bonded CFS
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect('carrier')}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white hover:bg-blue-50 hover:text-[#1677FF] border border-slate-200 transition-colors"
            >
              Car Carrier Transit
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect('nairobi')}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white hover:bg-blue-50 hover:text-[#1677FF] border border-slate-200 transition-colors"
            >
              Nairobi Final Hub
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              New Physical Location Name *
            </label>
            <input
              type="text"
              required
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. KPA Container Terminal 2, Berth 21"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Location Type *
              </label>
              <select
                value={locationType}
                onChange={(e) => setLocationType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              >
                <option value="auction_yard">Auction Yard</option>
                <option value="exporter_holding_yard">Exporter Holding Yard</option>
                <option value="inspection_facility">Inspection Facility</option>
                <option value="overseas_port">Overseas Port</option>
                <option value="vessel_at_sea">Vessel at Sea</option>
                <option value="port_of_mombasa">Port of Mombasa</option>
                <option value="customs_controlled_facility">Customs CFS Depot</option>
                <option value="inland_transport">Inland Transport Vehicle</option>
                <option value="final_delivery">Final Delivery Location</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Reliability Status *
              </label>
              <select
                value={reliability}
                onChange={(e) => setReliability(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              >
                <option value="VERIFIED">VERIFIED (Evidence Attached)</option>
                <option value="LAST_KNOWN">LAST KNOWN (Checkpoint)</option>
                <option value="ESTIMATED">ESTIMATED (Predicted)</option>
                <option value="UNAVAILABLE">UNAVAILABLE</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">City or Port *</label>
              <input
                type="text"
                required
                value={cityOrPort}
                onChange={(e) => setCityOrPort(e.target.value)}
                placeholder="e.g. Mombasa"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Country *</label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Kenya"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Specific Facility / Bay (Optional)</label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              placeholder="e.g. Berth 1 Holding Bay C"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Current Custodian *</label>
              <input
                type="text"
                required
                value={custodian}
                onChange={(e) => setCustodian(e.target.value)}
                placeholder="e.g. Kenya Ports Authority"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Custodian Entity Type *</label>
              <select
                value={custodianType}
                onChange={(e) => setCustodianType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              >
                <option value="port_authority">Port Authority / Terminal</option>
                <option value="shipping_line">Shipping Line</option>
                <option value="cfs_operator">CFS Depot Operator</option>
                <option value="transporter">Inland Haulier / Transporter</option>
                <option value="clearing_agent">Clearing Agent</option>
                <option value="exporter">Exporter</option>
                <option value="auction_operator">Auction Operator</option>
                <option value="customer">Customer Consignee</option>
                <option value="autobid_custody">AutoBid Custody</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="-4.0622"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="39.6483"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Supporting Evidence / Reference</label>
            <input
              type="text"
              value={supportingEvidenceRef}
              onChange={(e) => setSupportingEvidenceRef(e.target.value)}
              placeholder="e.g. KPA Gate Pass #GP-88912 or Discharge Manifest #BM-902"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Log Notes (Optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Specific notes on vehicle physical condition, yard slot, or transfer..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-[#1677FF] focus:outline-hidden"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1677FF] hover:bg-[#125ecc] text-white font-bold transition-colors shadow-sm"
            >
              Record Movement Event
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
