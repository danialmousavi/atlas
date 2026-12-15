"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import styles from "./segmented-tabs.module.css";

export interface SegmentedTab {
  id: string;
  label: string;
}

export interface SegmentedTabsProps {
  id: string;
  label: string;
  items: readonly SegmentedTab[];
  value: string;
  onValueChange: (value: string) => void;
  dir?: "rtl" | "ltr";
  className?: string;
}

export function SegmentedTabs({
  id,
  label,
  items,
  value,
  onValueChange,
  dir = "rtl",
  className,
}: SegmentedTabsProps) {
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const delta = (event.key === "ArrowLeft") === (dir === "rtl") ? 1 : -1;
      next = (index + delta + items.length) % items.length;
    } else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    const item = items[next];
    if (!item) return;
    event.preventDefault();
    onValueChange(item.id);
    buttons.current[item.id]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      dir={dir}
      className={cn(styles.tabs, className)}
    >
      {items.map((item, index) => (
        <button
          key={item.id}
          ref={(element) => {
            buttons.current[item.id] = element;
          }}
          id={`${id}-tab-${item.id}`}
          role="tab"
          type="button"
          aria-selected={value === item.id}
          aria-controls={`${id}-panel-${item.id}`}
          tabIndex={value === item.id ? 0 : -1}
          onClick={() => onValueChange(item.id)}
          onKeyDown={(event) => navigate(event, index)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
