import { useState } from "react";
import { demoCode, demoCodeLifetime, demoResendDelay } from "@/config/auth-demo";
import { selectDemoAccounts, startDemoSession } from "@/store/features/auth/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { LoginPhoneForm } from "./login-phone-form";
import { LoginOtpForm } from "./login-otp-form";
import { RegisterForm } from "./register-form";

export interface AuthStepProps {
  titleId: string;
  descriptionId: string;
  onClose: () => void;
}

type Step = "phone" | "otp" | "register";

/** Run the demo steps locally and hand the signed-in account to Redux. */
export function AuthFlow(props: AuthStepProps) {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector(selectDemoAccounts);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [issuedAt, setIssuedAt] = useState(0);

  /** Preserve the countdown when returning to the same number. */
  function showCode(number: string) {
    if (number !== phone) setIssuedAt(Date.now());
    setPhone(number);
    setStep("otp");
  }

  /** Check the sample code and choose the next step from the demo account list. */
  function verifyCode(code: string) {
    if (Date.now() >= issuedAt + demoCodeLifetime) return "کد منقضی شده است. کد جدید بگیرید.";
    if (code !== demoCode) return "کد تأیید اشتباه است.";
    const account = accounts[phone];
    if (account) dispatch(startDemoSession(account));
    else setStep("register");
  }

  if (step === "phone") {
    return <LoginPhoneForm {...props} initialPhone={phone} onContinue={showCode} />;
  }
  if (step === "otp") {
    return (
      <LoginOtpForm
        {...props}
        phone={phone}
        deadline={issuedAt + demoResendDelay}
        onResend={() => setIssuedAt(Date.now())}
        onBack={() => setStep("phone")}
        onContinue={verifyCode}
      />
    );
  }
  return (
    <RegisterForm
      {...props}
      onBack={() => setStep("otp")}
      onContinue={({ firstName, lastName, nationalId }) =>
        dispatch(startDemoSession({ phone, fullName: `${firstName} ${lastName}`, nationalId }))
      }
    />
  );
}
