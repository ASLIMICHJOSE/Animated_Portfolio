"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Sparkles, BookOpen, Heart, GraduationCap, Briefcase } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { portfolioData } from "@/data/portfolio";
import { initGSAP } from "@/lib/animations";
import { useTilt3D } from "@/hooks/useTilt3D";

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const cardWrapperRef = useRef<HTMLDivElement | null>(null);
  const bioRef = useRef<HTMLDivElement | null>(null);
  const credentialsRef = useRef<HTMLDivElement | null>(null);
  const learningRef = useRef<HTMLDivElement | null>(null);
  const interestsRef = useRef<HTMLDivElement | null>(null);

  const portraitTiltRef = useTilt3D<HTMLDivElement>({ maxTilt: 7, scale: 1.02 });
  const eduTiltRef = useTilt3D<HTMLDivElement>({ maxTilt: 5, scale: 1.015 });
  const expTiltRef = useTilt3D<HTMLDivElement>({ maxTilt: 5, scale: 1.015 });

  useEffect(() => {
    const { gsap } = initGSAP();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      if (bgImageRef.current && sectionRef.current) {
        gsap.to(bgImageRef.current, {
          yPercent: 18,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.0,
          },
        });
      }

      const isMobile = window.innerWidth < 768;

      if (cardWrapperRef.current) {
        gsap.fromTo(
          cardWrapperRef.current,
          {
            opacity: 0,
            y: isMobile ? 28 : 45,
            x: isMobile ? 0 : -45,
            rotateY: isMobile ? 0 : -16,
            scale: isMobile ? 1 : 0.94,
            transformOrigin: "left center",
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotateY: 0,
            scale: 1,
            duration: isMobile ? 0.65 : 0.95,
            ease: "back.out(1.15)",
            scrollTrigger: {
              trigger: cardWrapperRef.current,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      const rightPanels = [
        bioRef.current,
        credentialsRef.current,
        learningRef.current,
        interestsRef.current,
      ].filter(Boolean) as HTMLElement[];

      rightPanels.forEach((el, idx) => {
        gsap.fromTo(
          el,
          {
            opacity: 0,
            y: isMobile ? 22 : 38,
            x: isMobile ? 0 : 42,
            rotateX: isMobile ? 0 : 10,
            scale: isMobile ? 1 : 0.96,
            transformOrigin: "top center",
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotateX: 0,
            scale: 1,
            duration: isMobile ? 0.55 : 0.85,
            delay: idx * 0.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen py-20 sm:py-32 px-4 sm:px-8 overflow-hidden flex items-center bg-[#201C19]"
    >
      {/* Dynamic Layer 0: Full-Bleed Anime Autumn Garden Background */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 w-full h-[120%] -top-[10%] pointer-events-none will-change-transform"
      >
        <Image
          src="/images/about-autumn-garden.jpg"
          alt="Tranquil traditional veranda overlooking an autumn maple garden"
          fill
          sizes="100vw"
          className="object-cover object-center brightness-[0.75] contrast-[1.05]"
        />
      </div>

      {/* Dynamic Layer 1: Atmospheric Golden Hour Lighting & Ambient Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#201C19] via-[#201C19]/60 to-[#201C19] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(240,163,82,0.18)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-[#C96F3B]/15 blur-[120px] pointer-events-none" />

      {/* Dynamic Layer 2: Editorial Content with Frosted Glass Panels */}
      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <SectionHeading
          number="ACT 01 / ESSENCE"
          categoryLabel="Philosophy & Profile"
          title="Bridging Narrative & Structure"
          highlightWord="Structure"
          description="Crafting digital environments that marry the emotional warmth of cinematic visuals with the rigorous discipline of modern web engineering."
        />

        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          style={{ perspective: "1400px" }}
        >
          {/* Left Column: Portrait Card with Zero-Rerender 3D Tilt */}
          <div ref={cardWrapperRef} className="lg:col-span-5 relative w-full will-change-transform">
            <div
              ref={portraitTiltRef}
              className="tilt-card-3d relative rounded-2xl overflow-hidden glass-panel border border-[#C96F3B]/35 hover:border-[#F0A352] transition-colors duration-300 shadow-2xl shadow-black/70 group"
            >
              {/* Top Amber Flare */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500 z-30" />

              {/* Specular Radial Glare */}
              <div className="tilt-glare-layer absolute inset-0 pointer-events-none z-30 rounded-2xl" />

              {/* Image Container */}
              <div className="relative h-80 sm:h-96 w-full overflow-hidden">
                <Image
                  src="/images/asli-mich-jose.jpg"
                  alt="Asli Mich Jose - Full-Stack Web & Frontend Developer"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#201C19] via-[#201C19]/20 to-transparent opacity-90" />

                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#201C19]/85 backdrop-blur-md border border-[#F0A352]/40 text-xs font-mono text-[#F0A352] flex items-center gap-1.5 shadow-md">
                  <Sparkles className="w-3 h-3 text-[#F0A352]" />
                  <span>Asli Mich Jose · Profile</span>
                </div>
              </div>

              {/* Quote Block */}
              <div className="p-6 bg-[#201C19]/95 backdrop-blur-md border-t border-[#C96F3B]/20 relative z-20">
                <blockquote className="font-serif italic text-sm sm:text-base text-[#F5EFE5]/90 mb-3 leading-relaxed">
                  &ldquo;{portfolioData.personal.philosophy}&rdquo;
                </blockquote>
                <div className="flex items-center justify-between pt-3 border-t border-[#C96F3B]/15">
                  <span className="text-xs font-mono text-[#F0A352]">
                    — {portfolioData.personal.name}
                  </span>
                  <span className="text-xs font-mono text-[#F5EFE5]/50 uppercase tracking-widest">
                    Perspective
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute -inset-2 rounded-2xl border border-[#F0A352]/20 -z-10 translate-x-3 translate-y-3 pointer-events-none" />
          </div>

          {/* Right Column: Narrative & Pillars */}
          <div className="lg:col-span-7 flex flex-col gap-7" style={{ perspective: "1200px" }}>
            {/* Bio Paragraphs */}
            <div
              ref={bioRef}
              className="relative overflow-hidden space-y-4 p-6 sm:p-7 rounded-2xl glass-panel border border-[#C96F3B]/25 shadow-xl transition-colors duration-300 hover:border-[#F0A352]/45 group will-change-transform"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-500" />
              {portfolioData.personal.bio.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-base sm:text-lg text-[#F5EFE5]/85 font-sans font-light leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Education & Experience Credentials Grid */}
            <div ref={credentialsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4 will-change-transform">
              <div
                ref={eduTiltRef}
                className="tilt-card-3d relative overflow-hidden p-4 sm:p-5 rounded-2xl glass-panel border border-[#C96F3B]/30 hover:border-[#F0A352] transition-colors bg-[#181310]/85 group"
              >
                <div className="tilt-glare-layer absolute inset-0 pointer-events-none z-20 rounded-2xl" />
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-45 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-2.5 text-xs font-mono text-[#F0A352] uppercase tracking-wider mb-2">
                  <GraduationCap className="w-4 h-4 text-[#F0A352]" />
                  <span>Education</span>
                </div>
                <h4 className="text-sm sm:text-base font-serif font-bold text-[#F5EFE5] leading-snug">
                  {portfolioData.personal.education.degree}
                </h4>
                <p className="text-xs text-[#FFE8B8] mt-1 font-mono">
                  {portfolioData.personal.education.institution}
                </p>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2D1E16] text-[#F0A352] border border-[#C96F3B]/30">
                  {portfolioData.personal.education.period}
                </span>
              </div>

              <div
                ref={expTiltRef}
                className="tilt-card-3d relative overflow-hidden p-4 sm:p-5 rounded-2xl glass-panel border border-[#C96F3B]/30 hover:border-[#F0A352] transition-colors bg-[#181310]/85 group"
              >
                <div className="tilt-glare-layer absolute inset-0 pointer-events-none z-20 rounded-2xl" />
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-45 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-2.5 text-xs font-mono text-[#F0A352] uppercase tracking-wider mb-2">
                  <Briefcase className="w-4 h-4 text-[#F0A352]" />
                  <span>Industry Experience</span>
                </div>
                <h4 className="text-sm sm:text-base font-serif font-bold text-[#F5EFE5] leading-snug">
                  {portfolioData.personal.experience[0].role}
                </h4>
                <p className="text-xs text-[#FFE8B8] mt-1 font-mono">
                  {portfolioData.personal.experience[0].company}
                </p>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2D1E16] text-[#F0A352] border border-[#C96F3B]/30">
                  {portfolioData.personal.experience[0].period}
                </span>
              </div>
            </div>

            {/* Current Learning Goals */}
            <div
              ref={learningRef}
              className="relative overflow-hidden p-6 sm:p-7 rounded-2xl glass-panel-warm border border-[#C96F3B]/30 shadow-xl transition-colors duration-300 hover:border-[#F0A352]/50 group will-change-transform"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-45 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-2.5 text-xs font-mono text-[#F0A352] uppercase tracking-wider mb-4">
                <BookOpen className="w-4 h-4" />
                <span>Current Learning Expeditions</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {portfolioData.personal.currentLearning.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-sm text-[#F5EFE5]/90 font-sans"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C96F3B] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Development Interests */}
            <div
              ref={interestsRef}
              className="relative overflow-hidden p-5 rounded-2xl glass-panel border border-[#C96F3B]/20 transition-colors duration-300 hover:border-[#F0A352]/40 group will-change-transform"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-[#F5EFE5]/70 uppercase tracking-wider mb-3">
                <Heart className="w-3.5 h-3.5 text-[#C96F3B]" />
                <span>Areas of Creative Focus</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {portfolioData.personal.interests.map((interest, index) => (
                  <span
                    key={index}
                    className="px-3.5 py-1.5 rounded-full text-xs font-mono text-[#F5EFE5]/90 bg-[#392820]/80 border border-[#C96F3B]/35 hover:border-[#F0A352] hover:bg-[#392820] transition-colors"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
