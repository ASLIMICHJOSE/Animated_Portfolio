"use client";

import React, { useEffect, useRef } from "react";
import { initGSAP } from "@/lib/animations";

interface SectionHeadingProps {
  number: string;
  categoryLabel?: string;
  title: string;
  highlightWord?: string;
  description?: string;
  alignment?: "left" | "center";
  className?: string;
}

export default function SectionHeading({
  number,
  categoryLabel,
  title,
  highlightWord,
  description,
  alignment = "center",
  className = "",
}: SectionHeadingProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const isCenter = alignment === "center";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const { gsap } = initGSAP();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      if (badgeRef.current) {
        tl.fromTo(
          badgeRef.current,
          { opacity: 0, y: 18, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.4)" },
          0
        );
      }

      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          {
            opacity: 0,
            y: 34,
            rotateX: 22,
            transformOrigin: "bottom center",
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          0.08
        );
      }

      if (dividerRef.current) {
        tl.fromTo(
          dividerRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: "power2.out" },
          0.2
        );
      }

      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" },
          0.26
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const renderTitle = () => {
    if (!highlightWord) return title;
    const parts = title.split(highlightWord);
    return (
      <>
        {parts[0]}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F0A352] to-[#C96F3B] underline decoration-[#9E472D]/50 underline-offset-8">
          {highlightWord}
        </span>
        {parts[1]}
      </>
    );
  };

  return (
    <div
      ref={containerRef}
      style={{ perspective: "900px" }}
      className={`mb-16 md:mb-20 ${
        isCenter ? "text-center mx-auto max-w-3xl" : "text-left max-w-2xl"
      } ${className}`}
    >
      {/* Chapter Badge */}
      <div
        ref={badgeRef}
        className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#392820]/65 border border-[#C96F3B]/35 backdrop-blur-sm text-xs font-mono tracking-widest text-[#F0A352] mb-5 ${
          isCenter ? "justify-center" : ""
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#C96F3B] animate-pulse" />
        <span>{number}</span>
        {categoryLabel && (
          <>
            <span className="text-[#F5EFE5]/30">|</span>
            <span className="tracking-wider text-[#F5EFE5]/90 font-mono text-[11px] uppercase">
              {categoryLabel}
            </span>
          </>
        )}
      </div>

      {/* Main Title */}
      <h2
        ref={titleRef}
        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-[#F5EFE5] tracking-tight leading-[1.15] will-change-transform"
      >
        {renderTitle()}
      </h2>

      {/* Decorative Autumn Accent Line */}
      <div
        ref={dividerRef}
        className={`flex items-center gap-3 my-5 origin-center ${
          isCenter ? "justify-center" : "justify-start origin-left"
        }`}
      >
        <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#C96F3B]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#F0A352] shadow-[0_0_8px_#F0A352]" />
        <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#C96F3B]" />
      </div>

      {/* Description */}
      {description && (
        <p
          ref={descRef}
          className="text-base sm:text-lg text-[#F5EFE5]/75 leading-relaxed font-sans font-light"
        >
          {description}
        </p>
      )}
    </div>
  );
}
