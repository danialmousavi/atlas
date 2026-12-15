"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollMotionProps {
  as?: "div" | "article";
  className?: string;
  children: ReactNode;
  variant?: string;
  /** Viewport fractions where the element's top starts and finishes the motion. */
  start?: number;
  end?: number;
}

/** Scrubs decorative layers through a reversible viewport-based progress value. */
export function ScrollMotion({
  as: Tag = "div",
  className,
  children,
  variant,
  start = 0.92,
  end = 0.38,
}: ScrollMotionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | null = null;
    let inView = true;

    function update() {
      frame = null;
      const top = element!.getBoundingClientRect().top;
      const height = window.innerHeight;
      const progress = reduced.matches
        ? 1
        : Math.min(1, Math.max(0, (height * start - top) / (height * Math.max(0.01, start - end))));
      element!.style.setProperty("--scroll-progress", progress.toFixed(4));
    }

    function schedule() {
      if (inView && frame === null) frame = requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      update();
    });
    observer.observe(element);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", update);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [start, end]);

  return (
    <Tag ref={ref} className={className} data-scroll-motion={variant}>
      {children}
    </Tag>
  );
}
