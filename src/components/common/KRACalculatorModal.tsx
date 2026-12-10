import React, { useEffect, useState } from 'react';
import { X, Calculator, ShieldCheck, AlertTriangle } from 'lucide-react';
import { calculateLiveImportDuty, LiveDutyBreakdown } from '../../lib/transactions';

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
  const [fuelType, setFuelType] = useState<'petrol' | 'diesel' | 'hybrid' | 'electric'>('petrol');
  const [liveBreakdown, setLiveBreakdown] = useState<LiveDutyBreakdown | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const currentYear = new Date().getFullYear();
  const vehicleAgeYears = Math.max(0, currentYear - vehicleYear);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsCalculating(true);
      try {
        const res = await calculateLiveImportDuty({
          vehicleValue: Math.max(1, auctionPriceJpy || 1),
          currency: 'JPY',
          engineCc: Math.min(10000, Math.max(50, engineCc || 1500)),
          fuelType,
          vehicleAgeYears: Math.min(50, vehicleAgeYears),
        });
        if (!cancelled) {
          setLiveBreakdown(res);
        }
      } catch {
        if (!cancelled) {
          setLiveBreakdown(null);
        }
      } finally {
        if (!cancelled) {
          setIsCalculating(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, auctionPriceJpy, engineCc, fuelType, vehicleAgeYears]);

  if (!isOpen) return null;

  // Fallback local calculation aligned with KRA Finance Act rates if offline
  const exchangeRateJpyKes = liveBreakdown?.exchangeRates?.JPY_TO_KES ?? 0.88;
  const usdToKes = liveBreakdown?.exchangeRates?.USD_TO_KES ?? 129;

  const fobPriceKes = liveBreakdown
    ? Math.round(liveBreakdown.vehicleValueUSD * usdToKes)
    : Math.round(auctionPriceJpy * exchangeRateJpyKes);
  const freightKes = liveBreakdown
    ? Math.round(liveBreakdown.shippingCostUSD * usdToKes)
    : Math.round(1800 * usdToKes);
  const insuranceKes = liveBreakdown
    ? Math.round(liveBreakdown.insuranceCostUSD * usdToKes)
    : Math.round(fobPriceKes * 0.01);
  const cifKes = liveBreakdown
    ? Math.round(liveBreakdown.cifUSD * usdToKes)
    : fobPriceKes + freightKes + insuranceKes;

  const customsValueKes = liveBreakdown ? liveBreakdown.customsValueKES : cifKes;
  const importDutyKes = liveBreakdown ? liveBreakdown.importDutyKES : Math.round(cifKes * 0.25);

  let fallbackExciseRate = 0.25;
  if (fuelType === 'electric') {
    fallbackExciseRate = 0.1;
  } else if (engineCc > 2500) {
    fallbackExciseRate = 0.35;
  } else if (engineCc > 1500) {
    fallbackExciseRate = 0.3;
  }
  const exciseRate = liveBreakdown ? liveBreakdown.exciseDutyRateApplied : fallbackExciseRate;
  const exciseDutyKes = liveBreakdown
    ? liveBreakdown.exciseDutyKES
    : Math.round((customsValueKes + importDutyKes) * exciseRate);
  const vatKes = liveBreakdown
    ? liveBreakdown.vatKES
    : Math.round((customsValueKes + importDutyKes + exciseDutyKes) * 0.16);
  const idfKes = liveBreakdown
    ? liveBreakdown.idfKES
    : Math.max(Math.round(customsValueKes * 0.035), 10000);
  const rdlKes = liveBreakdown ? liveBreakdown.rdlKES : Math.round(customsValueKes * 0.02);

  const totalKRADutiesKes = liveBreakdown
    ? liveBreakdown.totalTaxesAndDutiesKES
    : importDutyKes + exciseDutyKes + vatKes + idfKes + rdlKes;

  const portChargesKes = liveBreakdown ? liveBreakdown.portChargesKES : 35000;
  const clearingAgentFeeKes = liveBreakdown ? liveBreakdown.clearingFeesKES : 45000;
  const ntsaRegistrationKes = liveBreakdown ? liveBreakdown.ntsaInspectionKES : 14650;
  const localDeliveryKes = liveBreakdown ? liveBreakdown.inlandDeliveryKES : 25000;

  const totalLandedCostKes = liveBreakdown
    ? liveBreakdown.totalLandingCostKES
    : customsValueKes +
      totalKRADutiesKes +
      portChargesKes +
      clearingAgentFeeKes +
      ntsaRegistrationKes +
      localDeliveryKes;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#0F172A] border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-800 bg-[#0B1220]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                KRA &amp; Landed Cost Intelligence Calculator
              </h2>
              <p className="text-xs text-slate-400">
                {liveBreakdown
                  ? `Live ${liveBreakdown.tariffVersionName} tariff engine · Live FX rates`
                  : 'Official Kenya Revenue Authority tariff formula & doorstep estimation'}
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Auction Price (JPY)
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
                Engine (CC)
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
                Model Year
              </label>
              <input
                type="number"
                min={1990}
                max={currentYear}
                value={vehicleYear}
                onChange={(e) => setVehicleYear(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Powertrain
              </label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold focus:outline-none focus:border-teal-400"
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="hybrid">Hybrid</option>
                <option value="electric">Electric (10% EV)</option>
              </select>
            </div>
          </div>

          {liveBreakdown?.ageWarning && (
            <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{liveBreakdown.ageWarning}</span>
            </div>
          )}

          {/* Big Landed Cost Hero Banner */}
          <div className="p-5 rounded-xl bg-gradient-to-r from-teal-950/60 to-slate-900 border border-teal-500/40 text-center sm:text-left sm:flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">
                {isCalculating ? 'Recalculating live KRA estimate...' : 'Estimated Total Landed Doorstep Cost'}
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
                KES {totalLandedCostKes.toLocaleString()}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Approx. ¥{auctionPriceJpy.toLocaleString()} auction purchase + CRSP depreciation &amp; all duties
              </p>
            </div>
            <div className="mt-4 sm:mt-0 text-right sm:border-l sm:border-slate-800 sm:pl-6">
              <span className="text-[11px] text-slate-400 block">KRA Tax Component</span>
              <span className="text-base font-bold text-amber-400 font-mono">
                KES {totalKRADutiesKes.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-500 block">Includes Duty, Excise, VAT, IDF &amp; RDL</span>
            </div>
          </div>

          {/* Breakdown Section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Detailed Cost Breakdown &amp; Tariffs
            </h4>

            <div className="bg-slate-900/60 rounded-xl border border-slate-800 divide-y divide-slate-800 text-xs">
              {/* Vehicle & Shipping */}
              <div className="p-3.5 space-y-2">
                <span className="font-bold text-teal-400 block text-[11px] uppercase tracking-wider">
                  1. Procurement, Ocean Transit &amp; CRSP Valuation
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Japanese Auction Purchase (FOB @ {exchangeRateJpyKes.toFixed(4)} JPY/KES):</span>
                  <span className="font-mono tabular-nums">KES {fobPriceKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Ro-Ro Ocean Freight (Japan → Mombasa):</span>
                  <span className="font-mono tabular-nums">KES {freightKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Marine Transit Insurance (1.0%):</span>
                  <span className="font-mono tabular-nums">KES {insuranceKes.toLocaleString()}</span>
                </div>
                {liveBreakdown && liveBreakdown.crspDepreciationAmountKES > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>
                      CRSP Age Depreciation ({Math.round(liveBreakdown.crspDepreciationRate * 100)}% for {vehicleAgeYears}yr):
                    </span>
                    <span className="font-mono tabular-nums">
                      - KES {liveBreakdown.crspDepreciationAmountKES.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400 font-semibold border-t border-slate-800 pt-1.5">
                  <span>Depreciated Customs CIF Value:</span>
                  <span className="font-mono text-white">KES {customsValueKes.toLocaleString()}</span>
                </div>
              </div>

              {/* KRA Duties */}
              <div className="p-3.5 space-y-2 bg-slate-950/40">
                <span className="font-bold text-amber-400 block text-[11px] uppercase tracking-wider">
                  2. Kenya Revenue Authority (KRA) Taxes
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Import Duty (25% of Customs Value):</span>
                  <span className="font-mono tabular-nums">KES {importDutyKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>
                    Excise Duty ({Math.round(exciseRate * 100)}%
                    {liveBreakdown?.exciseDutyBracket ? ` · ${liveBreakdown.exciseDutyBracket}` : ''}):
                  </span>
                  <span className="font-mono tabular-nums">KES {exciseDutyKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Value Added Tax (16% VAT):</span>
                  <span className="font-mono tabular-nums">KES {vatKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Import Declaration Fee (IDF 3.5%, min KES 10,000):</span>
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
                  3. Port Clearance, Inspection &amp; Inland Delivery
                </span>
                <div className="flex justify-between text-slate-300">
                  <span>Kenya Ports Authority (KPA) Wharfage &amp; Handling:</span>
                  <span className="font-mono tabular-nums">KES {portChargesKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>KEBS / NTSA Inspection &amp; Registration:</span>
                  <span className="font-mono tabular-nums">KES {ntsaRegistrationKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Licensed Clearing Agency Commission:</span>
                  <span className="font-mono tabular-nums">KES {clearingAgentFeeKes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Mombasa → Nairobi Carrier Delivery:</span>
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
                {liveBreakdown?.disclaimer ||
                  'Estimated Import Cost incorporating KRA CRSP depreciation schedules. Final statutory taxes are confirmed upon Mombasa port customs assessment.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-800 bg-[#0B1220] flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            FX Benchmark: 1 JPY = {exchangeRateJpyKes.toFixed(4)} KES
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
