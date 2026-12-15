"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { insuranceMegaMenuCategories } from "@/config/insurance-mega-menu";
import type { InsuranceMenuCategoryIcon } from "@/types/insurance-mega-menu";
import styles from "./insurance-mega-menu.module.css";

export function InsuranceMegaMenu({ label, showDivider }: { label: string; showDivider: boolean }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current === null) return;
    clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      closeTimer.current = null;
    }, 180);
  };

  useEffect(
    () => () => {
      if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    },
    [],
  );

  const closeWhenFocusLeaves = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <li
      className={`${styles.wrapper} ${open ? styles.open : ""}`}
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
      onFocus={() => {
        cancelClose();
        setOpen(true);
      }}
      onBlur={closeWhenFocusLeaves}
    >
      {showDivider && (
        <span aria-hidden="true" className={styles.divider}>
          /
        </span>
      )}
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {label}
        <ChevronIcon />
      </button>
      <div
        className={styles.panel}
        role="menu"
        aria-label="انواع بیمه"
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
      >
        <div className={styles.categoryGrid}>
          {insuranceMegaMenuCategories.map((category) => (
            <section
              key={category.id}
              className={styles.category}
              aria-labelledby={`insurance-category-${category.id}`}
            >
              <h2 id={`insurance-category-${category.id}`}>
                <CategoryIcon name={category.icon} />
                {category.title}
              </h2>
              <ul>
                {category.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link href={item.href} role="menuitem" onClick={() => setOpen(false)}>
                        {item.label}
                      </Link>
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </li>
  );
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

function CategoryIcon({ name }: { name: InsuranceMenuCategoryIcon }) {
  const paths = {
    vehicle: (
      <>
        <path d="M4 16h16l-1.6-5.4a2 2 0 0 0-1.9-1.4H7.5a2 2 0 0 0-1.9 1.4L4 16Z" />
        <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16M7 20v1M17 20v1" />
      </>
    ),
    property: (
      <>
        <path d="M4 20V9l8-5 8 5v11M8 20v-6h8v6M9 10h.01M15 10h.01" />
      </>
    ),
    person: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 20c.5-3.4 2.4-5.2 5.5-5.2s5 1.8 5.5 5.2M17 7.5a2.5 2.5 0 0 1 0 5M19.5 20c-.2-2.1-1.2-3.7-3-4.6" />
      </>
    ),
    liability: (
      <>
        <rect x="5" y="5" width="14" height="14" rx="2" />
        <path d="M8 9h8M8 13h5M8 17h3" />
      </>
    ),
  } satisfies Record<InsuranceMenuCategoryIcon, ReactNode>;
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
