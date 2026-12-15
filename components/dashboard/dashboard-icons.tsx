import type { DashboardNavigationItem } from "@/types/dashboard";

interface DashboardIconProps {
  name: DashboardNavigationItem["icon"];
}

export function DashboardIcon({ name }: DashboardIconProps) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "user") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle {...common} cx="12" cy="8" r="3.5" />
        <path {...common} d="M4.5 20c.8-3.4 3.3-5.2 7.5-5.2s6.7 1.8 7.5 5.2" />
      </svg>
    );
  }

  if (name === "shield") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path {...common} d="M12 3.5 19 6v5.3c0 4.4-2.9 7.5-7 9.2-4.1-1.7-7-4.8-7-9.2V6l7-2.5Z" />
        <path {...common} d="m8.8 12 2.1 2.1 4.4-4.4" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect {...common} x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path {...common} d="M8 8h8M8 12h5M8 16h4" />
    </svg>
  );
}
