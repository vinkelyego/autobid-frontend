import { apiClient } from './api';
import { getStoredToken } from './auth';

export interface LiveDutyBreakdown {
  vehicleValueUSD: number;
  shippingCostUSD: number;
  insuranceCostUSD: number;
  cifUSD: number;
  crspDepreciationRate: number;
  crspDepreciationAmountKES: number;
  customsValueKES: number;
  importDutyKES: number;
  exciseDutyKES: number;
  vatKES: number;
  idfKES: number;
  rdlKES: number;
  portChargesKES: number;
  clearingFeesKES: number;
  ntsaInspectionKES: number;
  inlandDeliveryKES: number;
  totalTaxesAndDutiesKES: number;
  totalLandingCostKES: number;
  exchangeRates: {
    USD_TO_KES: number;
    JPY_TO_KES: number;
    GBP_TO_KES: number;
  };
  exciseDutyRateApplied: number;
  exciseDutyBracket: string;
  ageWarning?: string;
  tariffVersionName: string;
  disclaimer: string;
}

export async function calculateLiveImportDuty(params: {
  vehicleValue: number;
  currency?: 'USD' | 'JPY' | 'GBP' | 'KES';
  shippingCostUSD?: number;
  engineCc: number;
  fuelType: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  vehicleAgeYears?: number;
}): Promise<LiveDutyBreakdown> {
  const response = await apiClient.post<LiveDutyBreakdown>('/calculator/import-duty', params);
  return response.data;
}

export async function initiateLiveMpesaStk(
  params: {
    phoneNumber: string;
    amount: number;
    category?:
      | 'BID_BOND'
      | 'BIDDING_FEE'
      | 'VEHICLE_CIF'
      | 'KRA_DUTY'
      | 'CLEARING_HAULAGE'
      | 'PLATFORM_COMMISSION';
    auctionId?: string;
    description?: string;
  },
  twoFactorToken: string,
) {
  if (!getStoredToken()) return null;
  const response = await apiClient.post('/payments/mpesa/stk', params, {
    headers: { 'x-2fa-token': twoFactorToken },
  });
  return response.data;
}

export async function placeLiveBid(
  params: { auctionId: string; amount: number },
  twoFactorToken: string,
) {
  if (!getStoredToken()) return null;
  const response = await apiClient.post('/bids', params, {
    headers: { 'x-2fa-token': twoFactorToken },
  });
  return response.data;
}
