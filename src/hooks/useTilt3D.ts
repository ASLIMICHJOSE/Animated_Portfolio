"use client";

import { useEffect, useRef } from "react";

export interface Tilt3DOptions {
  /** Maximum tilt angle in degrees (default 8). */
  maxTilt?: number;
  /** Hover scale multiplier (default 1.022). */
  scale?: number;
  /** Perspective distance in pixels (default 1100). */
  perspective?: number;
  /** Disable tilt when true. */
  disabled?: boolean;
}

/**
 * Zero-rerender 3D tilt & specular glare controller.
 * Interpolates pointer coordinates on an animation frame loop and writes
 * CSS custom properties directly to the target element for 120fps smoothness.
 */
export function useTilt3D<T extends HTMLElement = HTMLDivElement>(
  options: Tilt3DOptions = {}
) {
  const {
    maxTilt = 8,
    scale = 1.022,
    perspective = 1100,
    disabled = false,
  } = options;

  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReduced || isCoarsePointer) return;

    el.style.setProperty("--tilt-perspective", `${perspective}px`);

    let targetRx = 0;
    let targetRy = 0;
    let targetGx = 50;
    let targetGy = 50;
    let targetScale = 1;
    let targetGlare = 0;

    let currRx = 0;
    let currRy = 0;
    let currGx = 50;
    let currGy = 50;
    let currScale = 1;
    let currGlare = 0;

    let rafId: number | null = null;
    let lastTime = performance.now();

    const applyVars = () => {
      el.style.setProperty("--rx", `${currRx.toFixed(3)}deg`);
      el.style.setProperty("--ry", `${currRy.toFixed(3)}deg`);
      el.style.setProperty("--gx", `${currGx.toFixed(2)}%`);
      el.style.setProperty("--gy", `${currGy.toFixed(2)}%`);
      el.style.setProperty("--tilt-scale", currScale.toFixed(4));
      el.style.setProperty("--glare-opacity", currGlare.toFixed(3));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const alpha = 1 - Math.exp(-14 * dt);

      currRx += (targetRx - currRx) * alpha;
      currRy += (targetRy - currRy) * alpha;
      currGx += (targetGx - currGx) * alpha;
      currGy += (targetGy - currGy) * alpha;
      currScale += (targetScale - currScale) * alpha;
      currGlare += (targetGlare - currGlare) * alpha;

      applyVars();

      const settled =
        Math.abs(targetRx - currRx) < 0.02 &&
        Math.abs(targetRy - currRy) < 0.02 &&
        Math.abs(targetScale - currScale) < 0.0005 &&
        Math.abs(targetGlare - currGlare) < 0.005;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        currRx = targetRx;
        currRy = targetRy;
        currScale = targetScale;
        currGlare = targetGlare;
        applyVars();
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
      const y = Math.min(rect.height, Math.max(0, e.clientY - rect.top));
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;

      targetRx = -ny * maxTilt;
      targetRy = nx * maxTilt;
      targetGx = (x / rect.width) * 100;
      targetGy = (y / rect.height) * 100;
      targetScale = scale;
      targetGlare = 1;
      startLoop();
    };

    const handlePointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      targetScale = 1;
      targetGlare = 0;
      startLoop();
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [maxTilt, scale, perspective, disabled]);

  return ref;
}

