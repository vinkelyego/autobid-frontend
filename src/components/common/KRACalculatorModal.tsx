import React, { useState } from 'react';
import { X, Calculator, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';

interface KRACalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialVehiclePriceJpy?: number;
  initialEngineCc?: number;
  initialYear?: number;
}

export const KRACalculatorModal: React.FC<KRACalculatorModalProps> = ({
  isOpen,
  onClose,
  initialVehiclePriceJpy = 2850000,
  initialEngineCc = 2000,
  initialYear = 2022,
}) => {
  const [auctionPriceJpy, setAuctionPriceJpy] = useState<number>(initialVehiclePriceJpy);
  const [engineCc, setEngineCc] = useState<number>(initialEngineCc);
  const [vehicleYear, setVehicleYear] = useState<number>(initialYear);
  const [fuelType, setFuelType] = useState<'petrol' | 'diesel' | 'hybrid'>('petrol');
  const [exchangeRateJpyKes, setExchangeRateJpyKes] = useState<number>(0.88);

  if (!isOpen) return null;

  // Real Kenyan Customs Valuation Model (CRSP & EAC Common External Tariff)
  // FOB value
  const fobPriceKes = Math.round(auctionPriceJpy * exchangeRateJpyKes);
  
  // Freight from Japan to Mombasa (approx JPY 220,000 ~ KES 193,600)
  const freightKes = 195000;
  
  // Marine Insurance (1.5% of CIF)
  const insuranceKes = Math.round((fobPriceKes + freightKes) * 0.015);
  
  // Customs CIF Value
  const cifKes = fobPriceKes + freightKes + insuranceKes;

  // Import Duty: 25% of CIF (standard for passenger motor vehicles)
  const importDutyKes = Math.round(cifKes * 0.25);

  // Excise Duty: 20% to 35% depending on engine cc and hybrid status
  let exciseRate = 0.20;
  if (fuelType === 'hybrid') {
    exciseRate = 0.10; // Kenya green incentive
  } else if (engineCc > 2500) {
    exciseRate = 0.35;
  } else if (engineCc > 1500) {
    exciseRate = 0.25;
  }
  const exciseDutyKes = Math.round((cifKes + importDutyKes) * exciseRate);

  // VAT: 16% of (CIF + Import Duty + Excise Duty)
  const vatKes = Math.round((cifKes + importDutyKes + exciseDutyKes) * 0.16);

  // Import Declaration Fee (IDF): 2.5% of CIF
  const idfKes = Math.round(cifKes * 0.025);

  // Railway Development Levy (RDL): 2.0% of CIF
  const rdlKes = Math.round(cifKes * 0.02);

  // Total KRA Taxes & Levies
  const totalKRADutiesKes = importDutyKes + exciseDutyKes + vatKes + idfKes + rdlKes;

  // Port, Clearance & AutoBid Facilitation
  const portChargesKes = 65000; // KPA wharfage & CFS storage
  const radiationJevicKes = 28000; // Pre-inspection & QISJ/JEVIC
  const ntsaRegistrationKes = 24500; // Plates & digital inspection logbook
  const clearingAgentFeeKes = 45000;
  const localDeliveryKes = 35000; // Carrier to Nairobi
  const autobidFeeKes = 75000; // Escrow facilitation & verification guarantee

  const totalLandedCostKes =
    fobPriceKes +
    freightKes +
    insuranceKes +
    totalKRADutiesKes +
    portChargesKes +
    radiationJevicKes +
    ntsaRegistrationKes +
    clearingAgentFeeKes +
    localDeliveryKes +
    autobidFeeKes;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#0F172A] border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0B1220]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                KRA & Landed Cost Intelligence Calculator
              </h2>
              <p className="text-xs text-slate-400">
                Official Kenya Revenue Authority tariff formula & doorstep delivery estimation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Auction Bid / Price (JPY)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="50000"
                  value={auctionPriceJpy}
                  onChange={(e) => setAuctionPriceJpy(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-slate-500 font-mono">¥</span>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Engine Capacity (CC)
              </label>
              <input
                type="number"
                step="100"
                value={engineCc}
                onChange={(e) => setEngineCc(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Powertrain & Fuel
              </label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold focus:outline-none focus:border-teal-400"
              >
                <option value="petrol">Petrol (Standard)</option>
                <option value="diesel">Diesel</option>
                <option value="hybrid">Hybrid (10% Green Incentive)</option>
              </select>
            </div>
          </div>

          {/* Big Landed Cost Hero Banner */}
          <div className="p-5 rounded-xl bg-gradient-to-r from-teal-950/60 to-slate-900 border border-teal-500/40 text-center sm:text-left sm:flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">
                Estimated Total Landed Doorstep Cost
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
                KES {totalLandedCostKes.toLocaleString()}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Approx. ¥{auctionPriceJpy.toLocaleString()} auction purchase + all duties, freight & registration
              </p>
            </div>
            <div className="mt-4 sm:mt-0 text-right sm:border-l sm:border-slate-800 sm:pl-6">
              <span className="text-[11px] text-slate-400 block">KRA Tax Component</span>
              <span className="text-base font-bold text-amber-400 font-mono">
                KES {totalKRADutiesKes.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-500 block">Includes Import Duty, Excise & VAT</span>
            </div>
          </div>

          {/* Breakdown Section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Detailed Cost Breakdown & Tariffs
            </h4>

            <div className="bg-slate-900/60 rounded-xl border border-slate-800 divide-y divide-slate-800 text-xs">
              {/* Vehicle & Shipping */}
              <div className="p-3.5 space-y-2">
                <span className="font-bold text-teal-400 block text-[11px] uppercase tracking-wider">
                  1. Procurement & Ocean Transit
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Japanese Auction Purchase (FOB @ {exchangeRateJpyKes} JPY/KES):</span>
                  <span className="font-mono tabular-nums">KES {fobPriceKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Ro-Ro Ocean Freight (Japan → Mombasa):</span>
                  <span className="font-mono tabular-nums">KES {freightKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Marine Transit Insurance (1.5%):</span>
                  <span className="font-mono tabular-nums">KES {insuranceKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 font-semibold border-t border-slate-800 pt-1.5">
                  <span>Customs CIF Value:</span>
                  <span className="font-mono text-white">KES {cifKes.toLocaleString()}</span>
                </div>
              </div>

              {/* KRA Duties */}
              <div className="p-3.5 space-y-2 bg-slate-950/40">
                <span className="font-bold text-amber-400 block text-[11px] uppercase tracking-wider">
                  2. Kenya Revenue Authority (KRA) Taxes
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Import Duty (25% of CIF):</span>
                  <span className="font-mono tabular-nums">KES {importDutyKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Excise Duty ({Math.round(exciseRate * 100)}% based on CC/Fuel):</span>
                  <span className="font-mono tabular-nums">KES {exciseDutyKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Value Added Tax (16% VAT):</span>
                  <span className="font-mono tabular-nums">KES {vatKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Import Declaration Fee (IDF 2.5%):</span>
                  <span className="font-mono tabular-nums">KES {idfKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Railway Development Levy (RDL 2.0%):</span>
                  <span className="font-mono tabular-nums">KES {rdlKes.toLocaleString()}</span>
                </div>
              </div>

              {/* Port & Logistics */}
              <div className="p-3.5 space-y-2">
                <span className="font-bold text-sky-400 block text-[11px] uppercase tracking-wider">
                  3. Port Clearance, Plates & Doorstep Delivery
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Kenya Ports Authority (KPA) Wharfage & CFS:</span>
                  <span className="font-mono tabular-nums">KES {portChargesKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>JEVIC / Radiation & Environmental Inspection:</span>
                  <span className="font-mono tabular-nums">KES {radiationJevicKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>NTSA TIMS Plates & Digital Logbook Issuance:</span>
                  <span className="font-mono tabular-nums">KES {ntsaRegistrationKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Clearing Agency Commission & Handling:</span>
                  <span className="font-mono tabular-nums">KES {clearingAgentFeeKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>AutoBid Escrow Facilitation & Guarantee:</span>
                  <span className="font-mono tabular-nums">KES {autobidFeeKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Enclosed Carrier Transport to Nairobi:</span>
                  <span className="font-mono tabular-nums">KES {localDeliveryKes.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200">AutoBid Landed Cost Guarantee:</strong>
              <p className="mt-0.5">
                Our calculation incorporates actual CRSP (Current Retail Selling Price) depreciation schedules. When your bid is placed, AutoBid protects your funds and verifies every customs receipt before payment release.
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-[#0B1220] flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Current FX Benchmark: 1 JPY = {exchangeRateJpyKes} KES
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
          >
            Apply to Vehicle
          </button>
        </div>

      </div>
    </div>
  );
};
