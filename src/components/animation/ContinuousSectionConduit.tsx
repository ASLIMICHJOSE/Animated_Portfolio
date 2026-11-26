"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { initGSAP } from "@/lib/animations";

interface ConduitNode {
  id: string;
  label: string;
  x: number;
  y: number;
  progressThreshold: number;
}

export default function ContinuousSectionConduit() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const glowPathRef = useRef<SVGPathElement | null>(null);
  const tracerHeadRef = useRef<SVGCircleElement | null>(null);
  const tracerGlowRef = useRef<SVGCircleElement | null>(null);

  const [pathD, setPathD] = useState<string>("");
  const [nodes, setNodes] = useState<ConduitNode[]>([]);
  const [activeNodeId, setActiveNodeId] = useState<string>("hero");

  const updatePathGeometry = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth < 768) {
      setPathD("");
      setNodes([]);
      return;
    }

    const mainEl = document.getElementById("main-content");
    if (!mainEl) return;

    const mainRect = mainEl.getBoundingClientRect();
    const mainTop = window.scrollY + mainRect.top;
    const width = mainEl.offsetWidth;
    const totalHeight = Math.max(1, mainEl.scrollHeight);

    const getElPoint = (selector: string, relX = 0.5, relY = 0.5) => {
      const el = document.querySelector(selector) as HTMLElement | null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const y = window.scrollY + r.top - mainTop + r.height * relY;
      const x = r.left - mainRect.left + r.width * relX;
      return { x, y };
    };

    const heroPoint = getElPoint("#hero", 0.5, 0.88) || { x: width * 0.5, y: 750 };
    const aboutEntrance = getElPoint("#about", 0.36, 0.2) || { x: width * 0.36, y: 1250 };
    const aboutMid = getElPoint("#about", 0.64, 0.74) || { x: width * 0.64, y: 1800 };
    const skillsEntrance = getElPoint("#skills", 0.42, 0.26) || { x: width * 0.42, y: 2450 };
    const skillsMid = getElPoint("#skills", 0.58, 0.74) || { x: width * 0.58, y: 3100 };
    const projectsEntrance = getElPoint("#projects", 0.5, 0.14) || { x: width * 0.5, y: 3800 };
    const projectsMid = getElPoint("#projects", 0.5, 0.55) || { x: width * 0.5, y: 4600 };
    const journeyEntrance = getElPoint("#journey", 0.5, 0.16) || { x: width * 0.5, y: 5600 };
    const journeyMid = getElPoint("#journey", 0.5, 0.55) || { x: width * 0.5, y: 6250 };
    const certsEntrance = getElPoint("#certifications", 0.38, 0.18) || { x: width * 0.38, y: 7000 };
    const certsMid = getElPoint("#certifications", 0.62, 0.72) || { x: width * 0.62, y: 7600 };
    const contactEntrance = getElPoint("#contact", 0.35, 0.22) || { x: width * 0.35, y: 8150 };
    const contactMid = getElPoint("#contact", 0.65, 0.56) || { x: width * 0.65, y: 8600 };
    const contactFooter = getElPoint("#contact", 0.5, 0.94) || { x: width * 0.5, y: 9000 };

    const points = [
      heroPoint,
      aboutEntrance,
      aboutMid,
      skillsEntrance,
      skillsMid,
      projectsEntrance,
      projectsMid,
      journeyEntrance,
      journeyMid,
      certsEntrance,
      certsMid,
      contactEntrance,
      contactMid,
      contactFooter,
    ];

    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const midY = (curr.y + next.y) / 2;
      d += ` C ${curr.x.toFixed(1)} ${midY.toFixed(1)}, ${next.x.toFixed(1)} ${midY.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
    }

    setPathD(d);

    setNodes([
      {
        id: "hero",
        label: "PROLOGUE // ORIGIN",
        x: heroPoint.x,
        y: heroPoint.y,
        progressThreshold: heroPoint.y / totalHeight,
      },
      {
        id: "about",
        label: "ACT 01 // ESSENCE",
        x: aboutEntrance.x,
        y: aboutEntrance.y,
        progressThreshold: aboutEntrance.y / totalHeight,
      },
      {
        id: "skills",
        label: "ACT 02 // TOOLKIT",
        x: skillsEntrance.x,
        y: skillsEntrance.y,
        progressThreshold: skillsEntrance.y / totalHeight,
      },
      {
        id: "projects",
        label: "ACT 03 // SHOWCASE",
        x: projectsEntrance.x,
        y: projectsEntrance.y,
        progressThreshold: projectsEntrance.y / totalHeight,
      },
      {
        id: "journey",
        label: "ACT 04 // ODYSSEY",
        x: journeyEntrance.x,
        y: journeyEntrance.y,
        progressThreshold: journeyEntrance.y / totalHeight,
      },
      {
        id: "certifications",
        label: "ACT 05 // CREDENTIALS",
        x: certsEntrance.x,
        y: certsEntrance.y,
        progressThreshold: certsEntrance.y / totalHeight,
      },
      {
        id: "contact",
        label: "ACT 06 // SANCTUARY",
        x: contactEntrance.x,
        y: contactEntrance.y,
        progressThreshold: contactEntrance.y / totalHeight,
      },
    ]);
  }, []);

  useEffect(() => {
    const { ScrollTrigger } = initGSAP();
    let rafId: number | null = null;

    const scheduleGeometryUpdate = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        updatePathGeometry();
        rafId = null;
      });
    };

    scheduleGeometryUpdate();

    const mainEl = document.getElementById("main-content");
    let resizeObserver: ResizeObserver | null = null;
    if (mainEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleGeometryUpdate);
      resizeObserver.observe(mainEl);
    }

    window.addEventListener("resize", scheduleGeometryUpdate, { passive: true });
    ScrollTrigger.addEventListener("refresh", scheduleGeometryUpdate);
    const timer = window.setTimeout(scheduleGeometryUpdate, 650);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleGeometryUpdate);
      ScrollTrigger.removeEventListener("refresh", scheduleGeometryUpdate);
    };
  }, [updatePathGeometry]);

  useEffect(() => {
    if (
      !pathD ||
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const { gsap, ScrollTrigger } = initGSAP();
    const mainEl = document.getElementById("main-content");
    const path = pathRef.current;
    const glowPath = glowPathRef.current;
    if (!path || !mainEl) return;

    const pathLength = path.getTotalLength ? path.getTotalLength() : 8000;

    gsap.set([path, glowPath], {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
    });

    const lutSteps = 160;
    const lut: { x: number; y: number }[] = [];
    if (path.getPointAtLength) {
      for (let i = 0; i <= lutSteps; i++) {
        const pt = path.getPointAtLength((i / lutSteps) * pathLength);
        lut.push({ x: Number(pt.x.toFixed(1)), y: Number(pt.y.toFixed(1)) });
      }
    }

    if (lut.length > 0) {
      const startPoint = lut[0];
      if (tracerHeadRef.current) {
        tracerHeadRef.current.setAttribute("cx", String(startPoint.x));
        tracerHeadRef.current.setAttribute("cy", String(startPoint.y));
      }
      if (tracerGlowRef.current) {
        tracerGlowRef.current.setAttribute("cx", String(startPoint.x));
        tracerGlowRef.current.setAttribute("cy", String(startPoint.y));
      }
    }

    const activeNodeIdRef = { current: "hero" };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: mainEl,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.0,
        onUpdate: (self) => {
          const currentOffset = (1 - self.progress) * pathLength;
          path.style.strokeDashoffset = String(currentOffset);
          if (glowPath) {
            glowPath.style.strokeDashoffset = String(currentOffset);
          }

          if (lut.length > 0) {
            const idxFloat = self.progress * lutSteps;
            const idx0 = Math.min(lutSteps, Math.floor(idxFloat));
            const idx1 = Math.min(lutSteps, idx0 + 1);
            const fraction = idxFloat - idx0;

            const pt0 = lut[idx0];
            const pt1 = lut[idx1] || pt0;
            const x = pt0.x + (pt1.x - pt0.x) * fraction;
            const y = pt0.y + (pt1.y - pt0.y) * fraction;

            if (tracerHeadRef.current) {
              tracerHeadRef.current.setAttribute("cx", String(x));
              tracerHeadRef.current.setAttribute("cy", String(y));
            }
            if (tracerGlowRef.current) {
              tracerGlowRef.current.setAttribute("cx", String(x));
              tracerGlowRef.current.setAttribute("cy", String(y));
            }

            let active = nodes[0]?.id ?? "hero";
            for (let i = nodes.length - 1; i >= 0; i--) {
              if (self.progress >= nodes[i].progressThreshold - 0.05) {
                active = nodes[i].id;
                break;
              }
            }
            if (active !== activeNodeIdRef.current) {
              activeNodeIdRef.current = active;
              setActiveNodeId(active);
            }
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [pathD, nodes]);

  if (!pathD) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible opacity-60 hidden md:block"
      aria-hidden="true"
    >
      <svg className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="globalConduitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C96F3B" stopOpacity="0.25" />
            <stop offset="25%" stopColor="#D97736" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#C96F3B" stopOpacity="0.38" />
            <stop offset="75%" stopColor="#F0A352" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#9E472D" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <path
          d={pathD}
          fill="none"
          stroke="rgba(201, 111, 59, 0.12)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        <path
          ref={glowPathRef}
          d={pathD}
          fill="none"
          stroke="rgba(240, 163, 82, 0.16)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          ref={pathRef}
          d={pathD}
          fill="none"
          stroke="url(#globalConduitGrad)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {nodes.map((node) => {
          const isCurrent = activeNodeId === node.id;
          return (
            <g key={node.id} className="transition-opacity duration-300">
              <circle
                cx={node.x}
                cy={node.y}
                r={isCurrent ? "11" : "6"}
                fill="none"
                stroke={isCurrent ? "#F0A352" : "rgba(201, 111, 59, 0.3)"}
                strokeWidth="1"
                opacity={isCurrent ? "0.65" : "0.2"}
              />

              <circle
                cx={node.x}
                cy={node.y}
                r={isCurrent ? "4.2" : "2.5"}
                fill={isCurrent ? "#FFF5E0" : "#C96F3B"}
                stroke="#F0A352"
                strokeWidth="1"
                opacity={isCurrent ? "0.9" : "0.45"}
              />

              <text
                x={node.x + 14}
                y={node.y + 3}
                fill={isCurrent ? "rgba(240, 163, 82, 0.75)" : "rgba(245, 239, 229, 0.24)"}
                fontSize="9"
                fontFamily="monospace"
                letterSpacing="1"
              >
                {node.label}
              </text>
            </g>
          );
        })}

        <circle
          ref={tracerGlowRef}
          cx="-100"
          cy="-100"
          r="9"
          fill="#F0A352"
          opacity="0.22"
        />
        <circle
          ref={tracerHeadRef}
          cx="-100"
          cy="-100"
          r="3.2"
          fill="#FFE8B8"
          stroke="#F0A352"
          strokeWidth="1.5"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}
