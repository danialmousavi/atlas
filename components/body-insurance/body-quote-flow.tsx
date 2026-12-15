"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  InsuranceQuoteActions,
  InsuranceQuoteCard,
} from "@/components/ui/insurance/insurance-quote-card";
import { bodyAssets } from "@/config/body-insurance";
import type { BodyVehicleType, BodyVehicleUse } from "@/config/body-quote";
import { simulateBodyPolicyLookup, type BodyPolicyHistory } from "@/lib/body-demo-lookup";
import { validatePlate, type PlateDraft, type VehicleDetails } from "@/lib/vehicle-quote";
import {
  confirmBodyQuote,
  selectConfirmedBodyQuote,
  type ConfirmedBodyQuote,
} from "@/store/features/body-insurance/body-quote-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { BodyPlate } from "./body-plate";
import { BodyHistoryPanel, BodyManualHistory } from "./body-history-panel";
import { BodyIdentityForm, BodyVehicleForm } from "./body-vehicle-fields";
import styles from "./body-quote.module.css";

type Screen =
  | { step: "identity" | "vehicle" | "lookup" | "manual" }
  | { step: "history"; history: BodyPolicyHistory };

const initialPlate: PlateDraft = {
  first: "",
  letter: "ب",
  middle: "",
  region: "",
  motorcycleNumber: "",
};
const initialDetails: VehicleDetails = { brand: "", model: "", year: "" };
const descriptions = {
  identity: "اطلاعات خودرو را وارد کنید",
  vehicle: "اطلاعات خودرو را وارد کنید",
  lookup: "در حال استعلام بیمه‌نامه شخص ثالث",
  history: "سابقه تخفیف بیمه‌نامه شخص ثالث خود را بررسی کنید",
  manual: "سابقه تخفیف بیمه‌نامه شخص ثالث خود را وارد کنید",
};

/** Drive the body insurance demo while keeping the entered vehicle data on the page. */
export function BodyQuoteFlow({ latestYear }: { latestYear: number }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const confirmed = useAppSelector(selectConfirmedBodyQuote);
  const [screen, setScreen] = useState<Screen>(confirmed?.previousStep ?? { step: "identity" });
  const [type, setType] = useState<BodyVehicleType>(confirmed?.type ?? "car");
  const [usage, setUsage] = useState<BodyVehicleUse>(confirmed?.usage ?? "personal");
  const [plate, setPlate] = useState(confirmed?.plate ?? initialPlate);
  const [zoneNumber, setZoneNumber] = useState(confirmed?.zoneNumber ?? "");
  const [nationalId, setNationalId] = useState(confirmed?.nationalId ?? "");
  const [details, setDetails] = useState(confirmed?.details ?? initialDetails);
  const [verifying, setVerifying] = useState(false);
  const freeZone = usage === "free-zone" || usage === "dotone-taxi";
  const ready =
    nationalId.length === 10 &&
    (freeZone
      ? /^\d{5}-\d{2}$/.test(zoneNumber)
      : Object.keys(validatePlate("car", plate)).length === 0);

  useEffect(() => {
    if (screen.step !== "lookup") return;
    const verifyTimer = window.setTimeout(() => setVerifying(true), 550);
    const resultTimer = window.setTimeout(() => {
      const result = simulateBodyPolicyLookup();
      setScreen(
        result.status === "found"
          ? { step: "history", history: result.history }
          : { step: "manual" },
      );
    }, 1400);
    return () => {
      window.clearTimeout(verifyTimer);
      window.clearTimeout(resultTimer);
    };
  }, [screen.step]);

  /** Return to specification fields without discarding the user's choices. */
  function showVehicle() {
    setScreen({ step: "vehicle" });
  }

  /** Open the next page without putting plate or owner information in the URL. */
  function continueToPreviousPolicy(previousStep: ConfirmedBodyQuote["previousStep"]) {
    dispatch(
      confirmBodyQuote({ type, usage, plate, zoneNumber, nationalId, details, previousStep }),
    );
    router.push("/body-insurance/previous-policy");
  }

  const plateProps = {
    plate,
    zoneNumber,
    freeZone,
    onPlateChange: setPlate,
    onZoneChange: setZoneNumber,
  };
  return (
    <div className={styles.quoteSpace}>
      <InsuranceQuoteCard
        titleId="body-quote-title"
        title="خرید بیمه بدنه"
        icon={bodyAssets.car}
        description={descriptions[screen.step]}
      >
        {screen.step === "identity" && (
          <BodyIdentityForm
            vehicleType={type}
            usage={usage}
            nationalId={nationalId}
            plate={<BodyPlate {...plateProps} />}
            ready={ready}
            onType={(next) => {
              if (next !== type) setDetails(initialDetails);
              setType(next);
            }}
            onUsage={setUsage}
            onNationalId={setNationalId}
            onContinue={showVehicle}
          />
        )}
        {screen.step === "vehicle" && (
          <BodyVehicleForm
            plate={<BodyPlate {...plateProps} readOnly />}
            vehicleType={type}
            details={details}
            latestYear={latestYear}
            onChange={setDetails}
            onBack={() => setScreen({ step: "identity" })}
            onContinue={() => {
              setVerifying(false);
              setScreen({ step: "lookup" });
            }}
          />
        )}
        {screen.step === "lookup" && (
          <>
            <div className={styles.loading} role="status">
              <span className={styles.spinner} aria-hidden="true" />
              {verifying ? "در حال بررسی تخفیف‌های بیمه‌نامه…" : "در حال دریافت سابقه بیمه‌نامه…"}
            </div>
            <InsuranceQuoteActions label="در حال استعلام" onBack={showVehicle} disabled />
          </>
        )}
        {screen.step === "history" && (
          <BodyHistoryPanel
            plate={<BodyPlate {...plateProps} readOnly />}
            history={screen.history}
            onBack={showVehicle}
            onContinue={() => continueToPreviousPolicy(screen)}
          />
        )}
        {screen.step === "manual" && (
          <BodyManualHistory
            onBack={showVehicle}
            initialHistory={
              confirmed?.previousStep.step === "manual" ? confirmed.previousStep.history : undefined
            }
            onContinue={(history) => continueToPreviousPolicy({ step: "manual", history })}
          />
        )}
      </InsuranceQuoteCard>
    </div>
  );
}
