"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import { initGSAP } from "@/lib/animations";
import { scrollToTarget } from "@/lib/scroll";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const globalProgressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const { gsap, ScrollTrigger } = initGSAP();

    const isTouchOrMobile =
      window.innerWidth < 768 ||
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0;

    // Silky exponential inertia on desktop; responsive native feel on touch
    const lenis = new Lenis({
      lerp: isTouchOrMobile ? 0.9 : 0.08,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
      syncTouch: false,
      infinite: false,
      autoResize: true,
    });

    window.__lenis = lenis;

    // Sync Lenis scroll events with GSAP ScrollTrigger & global progress hairline
    const handleLenisScroll = ({
      progress,
    }: {
      progress: number;
    }) => {
      ScrollTrigger.update();
      if (globalProgressRef.current) {
        globalProgressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      }
    };

    lenis.on("scroll", handleLenisScroll);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    // Disable GSAP lag smoothing when driving Lenis for zero frame-jump jitter
    gsap.ticker.lagSmoothing(0);

    // Intercept all in-page hash anchor clicks so every link uses Lenis
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const element = document.querySelector(href);
        if (element) {
          e.preventDefault();
          scrollToTarget(href, { offset: -20, duration: 1.2 });
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);

    // Keep ScrollTrigger & Lenis dimensions synchronized when layout settles
    let refreshRaf: number | null = null;
    const scheduleRefresh = () => {
      if (refreshRaf !== null) cancelAnimationFrame(refreshRaf);
      refreshRaf = requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
        refreshRaf = null;
      });
    };

    const mainEl = document.getElementById("main-content");
    let resizeObserver: ResizeObserver | null = null;
    if (mainEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        scheduleRefresh();
      });
      resizeObserver.observe(mainEl);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh).catch(() => {});
    }

    const settleTimer = window.setTimeout(scheduleRefresh, 450);

    return () => {
      window.clearTimeout(settleTimer);
      if (refreshRaf !== null) cancelAnimationFrame(refreshRaf);
      resizeObserver?.disconnect();
      gsap.ticker.remove(updateTicker);
      lenis.off("scroll", handleLenisScroll);
      document.removeEventListener("click", handleAnchorClick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return (
    <>
      {/* Ultra-slim Global Journey Progress Hairline (GPU scaleX only) */}
      <div
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none bg-transparent"
        aria-hidden="true"
      >
        <div
          ref={globalProgressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#C96F3B] via-[#F0A352] to-[#FFE8B8] shadow-[0_0_10px_rgba(240,163,82,0.7)] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      {children}
    </>
  );
}
