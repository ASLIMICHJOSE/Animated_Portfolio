"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

export const initGSAP = () => {
  if (typeof window !== "undefined" && !isRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });
    isRegistered = true;
  }
  return { gsap, ScrollTrigger };
};

export function animateDossierOpen(
  drawerEl: HTMLElement,
  laserLineEl: HTMLElement | null
) {
  const { gsap: g } = initGSAP();
  const tl = g.timeline();

  if (laserLineEl) {
    tl.fromTo(
      laserLineEl,
      { scaleY: 0, opacity: 1 },
      { scaleY: 1, opacity: 0.9, duration: 0.4, ease: "power2.out" },
      0
    );
  }

  tl.fromTo(
    drawerEl,
    {
      transformOrigin: "left center",
      scaleX: 0.08,
      rotateY: -55,
      skewY: 1.5,
      x: -36,
      opacity: 0.15,
      filter: "brightness(1.65) contrast(1.15)",
    },
    {
      scaleX: 1,
      rotateY: 0,
      skewY: 0,
      x: 0,
      opacity: 1,
      filter: "brightness(1) contrast(1)",
      duration: 0.65,
      ease: "back.out(1.15)",
    },
    0
  );

  const items = drawerEl.querySelectorAll<HTMLElement>(".dossier-spec-item");
  if (items.length > 0) {
    tl.fromTo(
      items,
      { x: 24, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.38,
        stagger: 0.035,
        ease: "power2.out",
      },
      0.16
    );
  }

  return tl;
}

export function animateDossierClose(
  drawerEl: HTMLElement,
  onComplete: () => void
) {
  const { gsap: g } = initGSAP();
  g.to(drawerEl, {
    transformOrigin: "left center",
    scaleX: 0.05,
    rotateY: -45,
    skewY: -1.5,
    x: -28,
    opacity: 0,
    duration: 0.32,
    ease: "power2.in",
    onComplete,
  });
}

export { gsap, ScrollTrigger };
