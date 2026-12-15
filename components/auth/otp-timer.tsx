import { useEffect, useState } from "react";
import { persianDigits } from "@/lib/vehicle-quote";

interface TimerProps {
  deadline: number;
  onResend: () => void;
}

/** Compute remaining seconds from a fixed deadline, even after a background tab resumes. */
function secondsLeft(deadline: number) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

/** Replace the countdown with a resend control once the delay has elapsed. */
export function OtpTimer({ deadline, onResend }: TimerProps) {
  const [seconds, setSeconds] = useState(() => secondsLeft(deadline));
  useEffect(() => {
    if (!seconds) return;
    const timer = window.setInterval(() => {
      const remaining = secondsLeft(deadline);
      setSeconds(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deadline, seconds]);

  const time = [Math.floor(seconds / 60), seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
  const box =
    "grid shrink-0 min-w-[72px] place-items-center rounded-xl border border-neutral-200 bg-neutral-50 px-2 font-medium";
  return seconds ? (
    <span className={box} role="timer" aria-label="زمان تا ارسال مجدد" dir="ltr">
      {persianDigits(time)}
    </span>
  ) : (
    <button type="button" className={box + " sm:min-w-[126px]"} onClick={onResend}>
      دریافت مجدد کد
    </button>
  );
}
