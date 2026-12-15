"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const enabled = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let lenis: Lenis | null = null;

    function sync() {
      lenis?.destroy();
      lenis = enabled.matches
        ? new Lenis({
            autoRaf: true,
            lerp: 0.1,
            smoothWheel: true,
            syncTouch: false,
            anchors: true,
            allowNestedScroll: true,
            autoToggle: true,
            stopInertiaOnNavigate: true,
            prevent: (node) =>
              Boolean(
                node.closest(
                  "dialog[open], [role='listbox'], [data-native-scroll], input, textarea, select, [contenteditable='true']",
                ),
              ),
          })
        : null;
    }

    sync();
    enabled.addEventListener("change", sync);
    return () => {
      enabled.removeEventListener("change", sync);
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
