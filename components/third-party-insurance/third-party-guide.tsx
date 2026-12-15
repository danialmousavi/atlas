"use client";

import { useId, useState } from "react";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import styles from "./third-party-guide.module.css";

export interface ThirdPartyGuideTopic {
  id: string;
  label: string;
  paragraphs: readonly string[];
  moreParagraphs?: readonly string[];
}

export interface ThirdPartyGuideProps {
  title: string;
  author: string;
  updatedAt: string;
  reviewer: string;
  topics: readonly ThirdPartyGuideTopic[];
}

function GuideIcon() {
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
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M9 8h4M9 12h2m1 4 2 2 3-4" />
    </svg>
  );
}

export function ThirdPartyGuide({
  title,
  author,
  updatedAt,
  reviewer,
  topics,
}: ThirdPartyGuideProps) {
  const [activeTopic, setActiveTopic] = useState(topics[0]?.id ?? "");
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const id = `third-party-guide-${useId().replace(/:/g, "")}`;

  if (!topics.length) return null;

  return (
    <Container as="section" className={styles.section} aria-labelledby={`${id}-title`} dir="rtl">
      <header className={styles.heading}>
        <IconBox size="md" className={styles.icon} aria-hidden="true">
          <GuideIcon />
        </IconBox>
        <h2 id={`${id}-title`}>{title}</h2>
        <div className={styles.meta}>
          <span>
            نویسنده: <strong>{author}</strong>
          </span>
          <span>
            آخرین بروزرسانی: <strong>{updatedAt}</strong>
          </span>
          <span>
            بازبین: <strong>{reviewer}</strong>
          </span>
        </div>
      </header>

      <SegmentedTabs
        id={id}
        label="موضوعات راهنمای خرید بیمه شخص ثالث"
        items={topics}
        value={activeTopic}
        onValueChange={setActiveTopic}
        className={styles.tabs}
      />

      {topics.map((topic) => {
        const expanded = expandedTopic === topic.id;
        const visibleParagraphs = expanded
          ? [...topic.paragraphs, ...(topic.moreParagraphs ?? [])]
          : topic.paragraphs;
        return (
          <div
            key={topic.id}
            id={`${id}-panel-${topic.id}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${topic.id}`}
            hidden={activeTopic !== topic.id}
            className={styles.panel}
          >
            <div className={styles.copy}>
              {visibleParagraphs.map((paragraph, index) => (
                <p key={index}>
                  {paragraph}
                  {index === visibleParagraphs.length - 1 &&
                    Boolean(topic.moreParagraphs?.length) && (
                      <>
                        {" "}
                        <button
                          type="button"
                          className={styles.more}
                          aria-expanded={expanded}
                          onClick={() => setExpandedTopic(expanded ? null : topic.id)}
                        >
                          {expanded ? "مشاهده کمتر" : "مشاهده بیشتر..."}
                        </button>
                      </>
                    )}
                </p>
              ))}
            </div>
          </div>
        );
      })}
    </Container>
  );
}
