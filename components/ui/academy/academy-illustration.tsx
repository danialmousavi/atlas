export type AcademyIllustrationVariant = "calendar" | "car-shield";

/** Code-native preview art; cards can replace it with a supplied image URL. */
export function AcademyIllustration({
  variant = "calendar",
}: {
  variant?: AcademyIllustrationVariant;
}) {
  return (
    <svg viewBox="0 0 320 220" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M81 166c-30-9-30-38-16-53-11-30 16-64 48-61 16-34 67-36 85-5 38-1 60 32 43 60 26 21 9 65-27 65Z"
        fill="var(--hero-glow-fade)"
      />
      <path
        d="M36 54h37M246 44h28M252 51h34M47 172h228"
        stroke="var(--hero-glow-soft)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M252 37c2-12 17-14 22-5 7-4 18 1 18 9h-43Z" fill="var(--hero-glow-soft)" />
      <circle cx="48" cy="68" r="4" fill="var(--hero-glow-soft)" />
      <circle cx="204" cy="37" r="3" fill="var(--hero-glow-soft)" />
      <rect y="178" width="320" height="42" fill="var(--hero-glow-fade)" />
      <rect
        x="111"
        y="40"
        width="84"
        height="138"
        rx="17"
        fill="var(--hero-glow-soft)"
        stroke="var(--accent)"
        strokeWidth="3"
      />
      <rect
        x="118"
        y="46"
        width="70"
        height="125"
        rx="12"
        fill="var(--surface)"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
      <path d="M138 47h30l-4 6h-22Z" fill="var(--accent)" />
      <rect x="127" y="65" width="52" height="67" rx="7" fill="var(--hero-glow-fade)" />
      <path
        d="m133 75 3 3 5-6M148 74h23M148 81h16M133 92h36M133 100h29M133 108h34M133 116h19"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="127" y="140" width="20" height="14" rx="4" fill="var(--accent)" />
      <path
        d="M153 144h24M153 151h16M142 163h23"
        stroke="var(--hero-glow-soft)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {variant === "calendar" ? (
        <>
          <rect x="183" y="118" width="66" height="52" rx="6" fill="var(--hero-glow-fade)" />
          <rect x="183" y="118" width="66" height="12" rx="4" fill="var(--accent)" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((column) => (
              <rect
                key={`${row}-${column}`}
                x={190 + column * 14}
                y={136 + row * 10}
                width="7"
                height="6"
                rx="2"
                fill={row === 1 && column === 2 ? "var(--orange)" : "var(--hero-glow-soft)"}
              />
            )),
          )}
          <path
            d="M194 113v10M237 113v10"
            stroke="var(--foreground)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="m225 60 27 12v20c0 21-14 34-27 42-14-8-28-21-28-42V72l28-12Z"
            fill="var(--hero-glow-soft)"
            stroke="var(--accent)"
            strokeWidth="5"
          />
          <path
            d="m210 92 11 11 20-25"
            stroke="var(--foreground)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="m67 151 13-26h41l16 26 12 8v17H57v-17l10-8Z" fill="var(--orange)" />
          <path d="m85 131-9 20h48l-12-20Z" fill="var(--surface)" />
          <path d="M98 131v20M65 161h14M130 161h9" stroke="var(--accent)" strokeWidth="3" />
          <circle cx="77" cy="175" r="9" fill="var(--foreground)" />
          <circle cx="130" cy="175" r="9" fill="var(--foreground)" />
          <circle cx="77" cy="175" r="4" fill="var(--surface)" />
          <circle cx="130" cy="175" r="4" fill="var(--surface)" />
        </>
      )}
      <path d="M39 178h246" stroke="var(--accent)" strokeWidth="2" />
    </svg>
  );
}
