import type { ComponentProps } from "react";

function LineIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function ProtectionIcon() {
  return (
    <LineIcon>
      <path d="m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z" />
      <path d="m8.5 11.5 2.5 2.5 4.5-5" />
    </LineIcon>
  );
}

export function PolicyIcon() {
  return (
    <LineIcon>
      <path d="M13 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h4M13 3l5 5M13 3v5h5v4M8 12h4M8 16h2" />
      <path d="m14 18 2 2 5-5" />
    </LineIcon>
  );
}

export function SupportIcon() {
  return (
    <LineIcon>
      <path d="M4 14v-3a8 8 0 0 1 16 0v3M4 12H3v6h4v-6H4ZM20 12h1v6h-4v-6h3ZM20 18c0 3-3 3-6 3" />
    </LineIcon>
  );
}

export function ScaleIcon() {
  return (
    <LineIcon>
      <path d="M12 4v16M8 20h8M4 7l16-2M5 7l-3 7h6L5 7ZM19 5l-3 7h6l-3-7Z" />
      <path d="M2 14a3 3 0 0 0 6 0M16 12a3 3 0 0 0 6 0" />
    </LineIcon>
  );
}
