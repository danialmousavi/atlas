import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { BodyVehicleType, BodyVehicleUse } from "@/config/body-quote";
import type { BodyPolicyHistory } from "@/lib/body-demo-lookup";
import type { QuoteJalaliDate } from "@/components/ui/insurance/insurance-quote-jalali-date";
import type { PlateDraft, VehicleDetails } from "@/lib/vehicle-quote";

type ConfirmedHistory =
  | { step: "history"; history: BodyPolicyHistory }
  | { step: "manual"; history: Pick<BodyPolicyHistory, "insurer" | "thirdPartyDiscount"> };

export interface ConfirmedBodyQuote {
  type: BodyVehicleType;
  usage: BodyVehicleUse;
  plate: PlateDraft;
  zoneNumber: string;
  nationalId: string;
  details: VehicleDetails;
  previousStep: ConfirmedHistory;
}

export interface BodyVehicleValueDraft {
  marketPrice: string;
  hasAccessories: boolean;
  accessoriesPrice: string;
}

interface ConfirmedBodyValuation {
  ownership: "yes" | "no" | "";
  insurer: string;
  expiry: QuoteJalaliDate;
  claim: "yes" | "no" | "";
  noClaimYears: string;
  value: BodyVehicleValueDraft;
}

const initialState: {
  confirmed: ConfirmedBodyQuote | null;
  valuation: ConfirmedBodyValuation | null;
} = {
  confirmed: null,
  valuation: null,
};

const bodyQuoteSlice = createSlice({
  name: "bodyQuote",
  initialState,
  reducers: {
    /** Retain the confirmed demo quote in memory so the user can go back. */
    confirmBodyQuote(state, action: PayloadAction<ConfirmedBodyQuote>) {
      state.confirmed = action.payload;
      state.valuation = null;
    },
    /** Retain the valuation and the selected answers for the price list and Back navigation. */
    confirmBodyValuation(state, action: PayloadAction<ConfirmedBodyValuation>) {
      state.valuation = action.payload;
    },
  },
  selectors: {
    selectConfirmedBodyQuote: (state) => state.confirmed,
    selectConfirmedBodyValuation: (state) => state.valuation,
  },
});

export const { confirmBodyQuote, confirmBodyValuation } = bodyQuoteSlice.actions;
export const { selectConfirmedBodyQuote, selectConfirmedBodyValuation } = bodyQuoteSlice.selectors;
export const bodyQuoteReducer = bodyQuoteSlice.reducer;
