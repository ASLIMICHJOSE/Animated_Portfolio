"use client";

import type Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
  onComplete?: () => void;
}

const EXPO_OUT = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Smoothly scrolls to a selector, element, or numeric Y coordinate via Lenis,
 * falling back cleanly when reduced motion is active or Lenis is unavailable.
 */
export function scrollToTarget(
  target: string | HTMLElement | number,
  options: ScrollToOptions = {}
) {
  if (typeof window === "undefined") return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { offset = -24, duration = 1.15, immediate = false, onComplete } = options;

  const resolvedTarget =
    typeof target === "string"
      ? (document.querySelector(target) as HTMLElement | null)
      : target;

  if (resolvedTarget === null) return;

  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(resolvedTarget, {
      offset,
      duration: prefersReduced || immediate ? 0 : duration,
      easing: EXPO_OUT,
      immediate: prefersReduced || immediate,
      onComplete,
    });
    return;
  }

  if (typeof resolvedTarget === "number") {
    window.scrollTo({
      top: resolvedTarget,
      behavior: prefersReduced || immediate ? "auto" : "smooth",
    });
    onComplete?.();
    return;
  }

  const top = resolvedTarget.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReduced || immediate ? "auto" : "smooth",
  });
  onComplete?.();
}

let lockCount = 0;

/** Reference-counted Lenis scroll lock for modals and drawers. */
export function lockSmoothScroll() {
  if (typeof window === "undefined") return;
  lockCount += 1;
  if (lockCount === 1) {
    window.__lenis?.stop();
    document.documentElement.classList.add("lenis-stopped");
  }
}

/** Releases a Lenis scroll lock when all modals/drawers have closed. */
export function unlockSmoothScroll() {
  if (typeof window === "undefined") return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.documentElement.classList.remove("lenis-stopped");
    window.__lenis?.start();
  }
}

