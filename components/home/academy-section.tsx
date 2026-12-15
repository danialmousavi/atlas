"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { AcademyCard, type AcademyCardProps } from "@/components/ui/academy/academy-card";
import styles from "./academy-section.module.css";

export interface AcademyArticle extends Omit<AcademyCardProps, "onPlay"> {
  id: string;
}

export interface AcademySectionProps {
  id?: string;
  title: string;
  description: string;
  micSrc: string;
  categories: readonly {
    id: string;
    label: string;
    items: readonly AcademyArticle[];
    emptyMessage?: string;
  }[];
  defaultCategory?: string;
  initialCount?: number;
  moreHref?: string;
}

export function AcademySection({
  id = "academy",
  title,
  description,
  micSrc,
  categories,
  defaultCategory,
  initialCount = 3,
  moreHref,
}: AcademySectionProps) {
  const [active, setActive] = useState(
    defaultCategory && categories.some((category) => category.id === defaultCategory)
      ? defaultCategory
      : (categories[0]?.id ?? ""),
  );
  const [selectedVideo, setSelectedVideo] = useState<AcademyArticle | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tabId = `academy-tabs-${useId().replace(/:/g, "")}`;
  const count = Math.max(1, initialCount);

  useEffect(() => {
    if (selectedVideo && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selectedVideo]);

  return (
    <Container as="section" id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <SegmentedTabs
            id={tabId}
            label="دسته‌بندی آکادمی"
            items={categories}
            value={active}
            onValueChange={setActive}
          />
          <div className={styles.introCopy}>
            <h2 id={`${id}-title`} className="font-heading text-2xl leading-10 font-bold text-ink">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-8 text-muted">{description}</p>
            {moreHref ? (
              <Button
                href={moreHref}
                size="sm"
                className="mt-6"
                endIcon={<span aria-hidden="true">⟵</span>}
              >
                مشاهده بیشتر
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                className="mt-6"
                aria-disabled="true"
                endIcon={<span aria-hidden="true">⟵</span>}
              >
                مشاهده بیشتر
              </Button>
            )}
          </div>
          <Image src={micSrc} alt="" width={208} height={240} className={styles.microphone} />
        </div>
        <div className={styles.panels}>
          {categories.map((category) => {
            const items = category.items.slice(0, count);
            return (
              <div
                key={category.id}
                id={`${tabId}-panel-${category.id}`}
                role="tabpanel"
                aria-labelledby={`${tabId}-tab-${category.id}`}
                hidden={active !== category.id}
              >
                {items.length ? (
                  <div className={styles.cards}>
                    {items.map((item) => (
                      <AcademyCard key={item.id} {...item} onPlay={() => setSelectedVideo(item)} />
                    ))}
                  </div>
                ) : (
                  <p className={styles.empty}>
                    {category.emptyMessage ?? "هنوز محتوایی در این بخش منتشر نشده است."}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="پخش آموزش"
        aria-labelledby={selectedVideo ? `${tabId}-video-title` : undefined}
        onClose={() => setSelectedVideo(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button
          type="button"
          className={styles.closeDialog}
          aria-label="بستن ویدیو"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {selectedVideo && (
          <>
            <h3
              id={`${tabId}-video-title`}
              className="mb-4 font-heading text-lg leading-8 font-bold"
            >
              {selectedVideo.title}
            </h3>
            <video
              key={selectedVideo.id}
              controls
              playsInline
              autoPlay
              preload="metadata"
              src={selectedVideo.videoSrc}
              poster={selectedVideo.imageSrc}
              className="w-full rounded-xl"
            >
              مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
            </video>
          </>
        )}
      </dialog>
    </Container>
  );
}
