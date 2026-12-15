"use client";

import { useEffect, useRef } from "react";
import styles from "./custom-cursor.module.css";

const nativeTargets =
  "input, textarea, select, [contenteditable='true'], [data-native-cursor], dialog[open], iframe, video, audio, :disabled, [aria-disabled='true']";
const interactiveTargets =
  "a[href], button, summary, label, [role='button'], [role='tab'], [role='radio']";

export function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    const dotElement = dot.current;
    const ringElement = ring.current;
    if (!element || !dotElement || !ringElement) return;

    const enabled = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let animation: number | null = null;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;
    let hasPosition = false;
    let visible = false;
    let selecting = false;

    function hide() {
      visible = false;
      element!.dataset.visible = "false";
      element!.dataset.pressed = "false";
      document.documentElement.removeAttribute("data-custom-cursor");
      if (animation !== null) cancelAnimationFrame(animation);
      animation = null;
    }

    function updateTarget(target: EventTarget | null) {
      if (!enabled.matches || !(target instanceof Element) || target.closest(nativeTargets)) {
        hide();
        return;
      }
      element!.dataset.interactive = String(Boolean(target.closest(interactiveTargets)));
      element!.dataset.visible = "true";
      document.documentElement.dataset.customCursor = "true";
      visible = true;
    }

    function animate() {
      ringX += (x - ringX) * 0.22;
      ringY += (y - ringY) * 0.22;
      ringElement!.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      animation =
        visible && Math.hypot(x - ringX, y - ringY) > 0.1 ? requestAnimationFrame(animate) : null;
    }

    function move(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== "mouse") return;
      if (event.buttons === 0) selecting = false;
      if (selecting) return;
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        ringX = x;
        ringY = y;
        ringElement!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      hasPosition = true;
      dotElement!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      updateTarget(event.target);
      if (visible && animation === null) animation = requestAnimationFrame(animate);
    }

    function over(event: PointerEvent) {
      if (hasPosition && !selecting && event.pointerType === "mouse") updateTarget(event.target);
    }

    function press() {
      element!.dataset.pressed = "true";
    }
    function release() {
      element!.dataset.pressed = "false";
      selecting = false;
    }
    function select() {
      selecting = true;
      hide();
    }
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Tab") hide();
    }
    function visibility() {
      if (document.hidden) hide();
    }
    function mediaChange() {
      if (!enabled.matches) hide();
    }
    function scroll() {
      if (hasPosition && visible) updateTarget(document.elementFromPoint(x, y));
    }

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerup", release, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("selectstart", select);
    document.addEventListener("keydown", keyboard);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", scroll, { passive: true });
    enabled.addEventListener("change", mediaChange);

    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("selectstart", select);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", scroll);
      enabled.removeEventListener("change", mediaChange);
    };
  }, []);

  return (
    <div ref={root} className={styles.cursor} aria-hidden="true">
      <span ref={dot} className={styles.dot} />
      <span ref={ring} className={styles.ring} />
    </div>
  );
}
