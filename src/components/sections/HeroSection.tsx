"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Sparkles, FolderGit2, Mail, ArrowDown } from "lucide-react";
import Button from "@/components/ui/Button";
import { portfolioData } from "@/data/portfolio";
import { initGSAP } from "@/lib/animations";
import { scrollToTarget } from "@/lib/scroll";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const foliageRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const leadRef = useRef<HTMLParagraphElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);

  const nameWords = portfolioData.personal.name.split(" ");

  useEffect(() => {
    const { gsap } = initGSAP();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const isMobile = window.innerWidth < 768;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        bgImageRef.current,
        { scale: 1.14, opacity: 0.55 },
        { scale: 1.0, opacity: 1, duration: 1.9, ease: "power2.out" },
        0
      ).fromTo(
        foliageRef.current,
        { opacity: 0, scale: 1.08 },
        { opacity: 0.85, scale: 1, duration: 1.5 },
        0.15
      );

      if (subtitleRef.current) {
        tl.fromTo(
          subtitleRef.current,
          { y: 24, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.3)" },
          0.25
        );
      }

      if (titleRef.current) {
        const wordInners = titleRef.current.querySelectorAll<HTMLElement>(".hero-word-inner");
        if (wordInners.length > 0) {
          tl.fromTo(
            wordInners,
            {
              yPercent: 115,
              rotateX: 28,
              opacity: 0,
              transformOrigin: "bottom center",
            },
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.95,
              stagger: 0.08,
              ease: "power4.out",
            },
            0.38
          );
        }
      }

      if (leadRef.current) {
        tl.fromTo(
          leadRef.current,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          0.65
        );
      }

      if (taglineRef.current) {
        tl.fromTo(
          taglineRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          0.76
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { y: 22, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.2)" },
          0.85
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          0.98
        );
      }

      if (containerRef.current && !isMobile) {
        gsap.to(bgImageRef.current, {
          yPercent: 18,
          scale: 1.07,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.0,
          },
        });

        gsap.to(foliageRef.current, {
          yPercent: -14,
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.0,
          },
        });

        gsap.to(contentRef.current, {
          yPercent: 26,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom 28%",
            scrub: 1.0,
          },
        });
      }
    }, containerRef);

    // Subtle 2.5D pointer depth on desktop (zero React re-renders via quickTo)
    let cleanupPointer: (() => void) | undefined;
    if (!isMobile && !isCoarsePointer && containerRef.current) {
      const container = containerRef.current;
      const bgX = bgImageRef.current
        ? gsap.quickTo(bgImageRef.current, "x", { duration: 0.9, ease: "power2.out" })
        : null;
      const bgY = bgImageRef.current
        ? gsap.quickTo(bgImageRef.current, "y", { duration: 0.9, ease: "power2.out" })
        : null;
      const folX = foliageRef.current
        ? gsap.quickTo(foliageRef.current, "x", { duration: 0.8, ease: "power2.out" })
        : null;
      const folY = foliageRef.current
        ? gsap.quickTo(foliageRef.current, "y", { duration: 0.8, ease: "power2.out" })
        : null;

      const handlePointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        bgX?.(-nx * 14);
        bgY?.(-ny * 10);
        folX?.(nx * 18);
        folY?.(ny * 12);
      };

      const handlePointerLeave = () => {
        bgX?.(0);
        bgY?.(0);
        folX?.(0);
        folY?.(0);
      };

      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });
      cleanupPointer = () => {
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
      };
    }

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative min-h-[92vh] sm:min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#201C19]"
    >
      {/* Layer 0: Anime Autumn City Backdrop */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 w-full h-[115%] -top-[7%] pointer-events-none will-change-transform"
      >
        <Image
          src="/images/hero-autumn-city.jpg"
          alt="Cinematic anime autumn city boulevard bathed in golden hour sunlight"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center brightness-[0.82] contrast-[1.08]"
        />
      </div>

      {/* Layer 1: Golden Hour Atmospheric Warmth & Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#201C19] via-[#201C19]/45 to-[#201C19]/25 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(240,163,82,0.20)_0%,transparent_65%)] pointer-events-none" />

      {/* Layer 2: Foreground Foliage & Bokeh Frame */}
      <div
        ref={foliageRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-70 will-change-transform mix-blend-screen"
      >
        <Image
          src="/images/foreground-foliage.jpg"
          alt="Foreground autumn foliage framing"
          fill
          priority
          sizes="100vw"
          className="object-cover object-top opacity-55"
        />
      </div>

      {/* Layer 3: Editorial Hero Content */}
      <div
        ref={contentRef}
        className="relative z-20 max-w-5xl mx-auto px-4 sm:px-8 text-center pt-24 sm:pt-28 pb-14 sm:pb-16 will-change-transform flex flex-col items-center justify-center w-full"
      >
        {/* Badge */}
        <div ref={subtitleRef} className="mb-4 sm:mb-6 flex flex-col items-center gap-2">
          <div className="relative overflow-hidden inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#201C19]/85 border border-[#C96F3B]/45 backdrop-blur-md shadow-lg shadow-black/30">
            <span className="absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-[#F0A352]/20 to-transparent shimmer-sweep pointer-events-none" />
            <Sparkles className="w-3.5 h-3.5 text-[#F0A352] animate-pulse" />
            <span className="text-[11px] sm:text-xs font-mono tracking-widest text-[#F0A352] uppercase">
              Creative Engineering &amp; UI/UX
            </span>
            <span className="text-[#F5EFE5]/40 text-xs hidden sm:inline">•</span>
            <span className="text-[11px] sm:text-xs font-mono text-[#F5EFE5]/85 uppercase tracking-wider hidden sm:inline">
              Autumn Journey
            </span>
          </div>
        </div>

        {/* Main Monolithic Identity with Masked 3D Word Reveal */}
        <h1
          ref={titleRef}
          style={{ perspective: "900px" }}
          className="text-3xl sm:text-5xl md:text-6xl lg:text-8xl font-serif font-extrabold text-[#F5EFE5] tracking-tight leading-[1.08] mb-4 sm:mb-6 drop-shadow-2xl px-2 flex flex-wrap justify-center gap-x-[0.26em]"
        >
          {nameWords.map((word, idx) => (
            <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-1">
              <span className="hero-word-inner inline-block will-change-transform">
                {word}
              </span>
            </span>
          ))}
        </h1>

        {/* Cinematic Subtitle & Statement */}
        <p
          ref={leadRef}
          className="text-base sm:text-xl md:text-2xl text-[#FFE8B8] font-serif font-normal max-w-3xl mb-3 sm:mb-4 leading-relaxed px-2"
        >
          {portfolioData.personal.title}
        </p>

        <p
          ref={taglineRef}
          className="text-xs sm:text-sm md:text-base text-[#F5EFE5]/75 font-sans font-light max-w-2xl mb-8 sm:mb-10 leading-relaxed px-2"
        >
          {portfolioData.personal.tagline}
        </p>

        {/* Call to Actions */}
        <div
          ref={ctaRef}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto max-w-xs sm:max-w-none"
        >
          <Button
            href="#projects"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto min-h-[48px]"
            icon={<FolderGit2 className="w-4 h-4" />}
            ariaLabel="Explore featured projects"
          >
            Explore Projects
          </Button>

          <Button
            href="#contact"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto min-h-[48px]"
            icon={<Mail className="w-4 h-4" />}
            ariaLabel="Get in touch with Asli Mich Jose"
          >
            Connect With Me
          </Button>
        </div>

        {/* Subtle Tech Stack Footer */}
        <div ref={metaRef} className="mt-8 sm:mt-12 flex flex-col items-center gap-8">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs font-mono text-[#F5EFE5]/65 max-w-xl px-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span className="text-emerald-400 font-medium">Available for Opportunities</span>
            </span>
            <span className="hidden sm:inline text-[#F5EFE5]/30">|</span>
            <span className="text-center text-[10px] sm:text-xs leading-normal">
              React.js • Node.js • Express.js • MongoDB • REST APIs
            </span>
          </div>

          {/* Interactive Scroll Indicator */}
          <button
            type="button"
            onClick={() => scrollToTarget("#about", { offset: -20, duration: 1.2 })}
            className="group flex flex-col items-center gap-1.5 opacity-75 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#F0A352] rounded-full px-3 py-1"
            aria-label="Scroll to About section"
          >
            <span className="text-[9px] sm:text-[10px] font-mono tracking-widest text-[#F0A352] uppercase group-hover:text-[#FFE8B8] transition-colors">
              Scroll to Journey
            </span>
            <ArrowDown className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-[#F0A352] animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
}
