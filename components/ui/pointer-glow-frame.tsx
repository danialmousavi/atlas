"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./pointer-glow-frame.module.css";

/** Keep pointer tracking in a small client wrapper; the card content stays composable. */
export function PointerGlowFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const animation = useRef<number | null>(null);
  const angle = useRef(0);
  const target = useRef(0);

  useEffect(
    () => () => {
      if (animation.current !== null) cancelAnimationFrame(animation.current);
    },
    [],
  );

  function animate() {
    const difference = ((target.current - angle.current + 540) % 360) - 180;
    angle.current = (angle.current + difference * 0.2 + 360) % 360;
    frame.current?.style.setProperty("--pointer-glow-angle", `${angle.current}deg`);
    animation.current = Math.abs(difference) > 0.1 ? requestAnimationFrame(animate) : null;
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    if (Math.hypot(x, y) < 8) return;
    target.current = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;

    if (element.dataset.glowActive !== "true") {
      angle.current = target.current;
      element.style.setProperty("--pointer-glow-angle", `${angle.current}deg`);
      element.dataset.glowActive = "true";
    }
    if (animation.current === null) animation.current = requestAnimationFrame(animate);
  }

  function leave() {
    if (frame.current) frame.current.dataset.glowActive = "false";
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
  }

  return (
    <div
      ref={frame}
      className={cn(styles.frame, className)}
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerCancel={leave}
    >
      <span className={styles.halo} aria-hidden="true" />
      {children}
      <span className={styles.rim} aria-hidden="true" />
    </div>
  );
}
