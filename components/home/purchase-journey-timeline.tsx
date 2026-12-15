"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { purchaseJourneyAnchors, purchaseJourneyViewBox } from "./purchase-journey-path";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Maps the viewport's reading line to arc length, so markers and fill arrive together. */
export function PurchaseJourneyTimeline({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mounted = ref.current;
    if (!mounted) return;
    const element = mounted;
    const steps = Array.from(element.querySelectorAll<HTMLElement>("[data-journey-step]"));
    const markers = Array.from(element.querySelectorAll<SVGCircleElement>("[data-journey-marker]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 639px)");
    let frame: number | null = null;
    let visible = true;

    function update() {
      frame = null;
      const bounds = element.getBoundingClientRect();
      const readingPosition = window.innerHeight * 0.68 - bounds.top;
      const points = purchaseJourneyAnchors.map((anchor, index) => {
        const stepBounds = steps[index]?.getBoundingClientRect();
        return {
          progress: anchor.progress,
          position:
            mobile.matches && stepBounds
              ? stepBounds.top - bounds.top + 4
              : (anchor.y / purchaseJourneyViewBox.height) * bounds.height,
        };
      });
      let progress = 0;
      for (const [index, point] of points.entries()) {
        if (readingPosition < point.position) break;
        const next = points[index + 1];
        progress = point.progress;
        if (next && readingPosition < next.position) {
          progress +=
            (next.progress - point.progress) *
            clamp((readingPosition - point.position) / (next.position - point.position));
          break;
        }
      }
      if (reduced.matches) progress = 1;
      element.style.setProperty("--journey-progress", String(progress));
      const firstPosition = points[0]?.position ?? 0;
      purchaseJourneyAnchors.forEach((anchor, index) => {
        const step = steps[index];
        const marker = markers[index];
        if (!step || !marker) return;
        const reached =
          reduced.matches ||
          (readingPosition >= firstPosition && progress + 0.00001 >= anchor.progress);
        step.dataset.reached = String(reached);
        marker.dataset.reached = String(reached);
        const next = purchaseJourneyAnchors[index + 1];
        step.style.setProperty(
          "--journey-segment",
          String(
            next ? clamp((progress - anchor.progress) / (next.progress - anchor.progress)) : 1,
          ),
        );
      });
    }

    function schedule() {
      if (visible && frame === null) frame = requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      schedule();
    });
    observer.observe(element);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    mobile.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      mobile.removeEventListener("change", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
