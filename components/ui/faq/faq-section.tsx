"use client";

import { useId, useState, type ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { cn } from "@/lib/cn";
import styles from "./faq-section.module.css";

export interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

export interface FaqSectionProps {
  id?: string;
  title: string;
  description?: string;
  items: readonly FaqItem[];
  icon?: ReactNode;
  initialOpenId?: string | null;
  standalone?: boolean;
  className?: string;
}

function DefaultFaqIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 11.5a8 8 0 1 0-4.8 7.3L20 20l-1.2-4.4A8 8 0 0 0 20 11.5Z" />
      <path d="M10 9.5a2.2 2.2 0 1 1 3.3 1.9c-.9.5-1.3 1-1.3 2" />
      <circle cx="12" cy="16" r=".65" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function FaqSection({
  id,
  title,
  description,
  items,
  icon,
  initialOpenId,
  standalone,
  className,
}: FaqSectionProps) {
  const generatedId = useId().replace(/:/g, "");
  const sectionId = id ?? `faq-${generatedId}`;
  const [openId, setOpenId] = useState<string | null>(
    initialOpenId === undefined ? (items[0]?.id ?? null) : initialOpenId,
  );

  if (!items.length) return null;

  const Title = standalone ? "h1" : "h2";
  const QuestionHeading = standalone ? "h2" : "h3";
  return (
    <Container
      as="section"
      id={sectionId}
      className={cn(styles.section, className)}
      data-standalone={standalone}
      aria-labelledby={`${sectionId}-title`}
      dir="rtl"
    >
      <div className={styles.heading}>
        {icon !== false && <IconBox aria-hidden="true">{icon ?? <DefaultFaqIcon />}</IconBox>}
        <Title id={`${sectionId}-title`}>{title}</Title>
        {description && <p className="text-sm leading-7 text-muted sm:text-base">{description}</p>}
      </div>

      <div className={styles.list}>
        {items.map((item) => {
          const open = openId === item.id;
          const questionId = `${sectionId}-${item.id}-question`;
          const answerId = `${sectionId}-${item.id}-answer`;

          return (
            <div key={item.id} className={styles.item}>
              <QuestionHeading>
                <button
                  id={questionId}
                  type="button"
                  className={styles.question}
                  aria-expanded={open}
                  aria-controls={answerId}
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  <span>{item.question}</span>
                  <span className={styles.chevron}>
                    <ChevronIcon />
                  </span>
                </button>
              </QuestionHeading>
              <div
                id={answerId}
                aria-labelledby={questionId}
                hidden={!open}
                className={styles.answer}
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </Container>
  );
}
