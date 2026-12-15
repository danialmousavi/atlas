import { cn } from "@/lib/cn";

export interface JourneyStepProps {
  number: number;
  title: string;
  description: string;
  className?: string;
}

const stepNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });

export function JourneyStep({ number, title, description, className }: JourneyStepProps) {
  return (
    <div className={cn("relative text-start", className)}>
      <span
        data-journey-number
        aria-hidden="true"
        className="relative z-10 inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-xs text-ink"
      >
        {stepNumber.format(number)}
      </span>
      <h3 className="mt-3 font-heading text-base leading-7 font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-muted">{description}</p>
    </div>
  );
}
