/** Coordinates and normalized arc lengths at curve 1 t=.5 and curve 2 t=.64. */
export const purchaseJourneyAnchors = [
  { x: 930, y: 20, progress: 0 },
  { x: 423.75, y: 48.125, progress: 0.228863725 },
  { x: 625.42912, y: 306.704, progress: 0.650326747 },
  { x: 420, y: 580, progress: 1 },
] as const;

export const purchaseJourneyViewBox = { width: 1000, height: 640 } as const;

const journeyCurve = "M930 20C700 20 90 45 90 170C90 270 850 245 850 470C850 590 610 580 420 580";

export function PurchaseJourneyPath({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1000 640"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={journeyCurve}
        stroke="var(--border)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        data-journey-fill
        d={journeyCurve}
        pathLength="1"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {purchaseJourneyAnchors.map((anchor, index) => (
        <circle
          data-journey-marker
          key={index}
          cx={anchor.x}
          cy={anchor.y}
          r="3.5"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
