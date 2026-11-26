"use client";

import React, { useEffect, useRef, useState, useCallback, useSyncExternalStore } from "react";
import Image from "next/image";
import ProjectCard from "@/components/ui/ProjectCard";
import { portfolioData, Project } from "@/data/portfolio";
import { animateDossierClose, animateDossierOpen, initGSAP } from "@/lib/animations";
import { lockSmoothScroll, scrollToTarget, unlockSmoothScroll } from "@/lib/scroll";
import {
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Cpu,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";

function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback, { passive: true });
  return () => window.removeEventListener("resize", callback);
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const cardsStageRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef<number>(0);

  const dossierRef = useRef<HTMLElement | null>(null);
  const laserSeamRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const isMobileView = useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth < 768,
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const projects = portfolioData.projects;
  const total = projects.length;

  // 1. Scroll-Trigger Stacking Timeline (Desktop only)
  useEffect(() => {
    if (isMobileView || reducedMotion) {
      return;
    }

    const { gsap, ScrollTrigger } = initGSAP();
    const section = sectionRef.current;
    const pinStage = pinStageRef.current;
    const cardsStage = cardsStageRef.current;
    if (!section || !pinStage || !cardsStage) return;

    const ctx = gsap.context(() => {
      if (bgImageRef.current) {
        gsap.to(bgImageRef.current, {
          yPercent: 14,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: pinStage,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.0,
          },
        });
      }

      const cards = cardsStage.querySelectorAll<HTMLElement>(".stacked-project-card");
      if (!cards || cards.length === 0) return;

      const TAB_OFFSET = 42;

      cards.forEach((card, i) => {
        gsap.set(card, { transformOrigin: "top center" });
        if (i === 0) {
          gsap.set(card, { yPercent: 0, y: 0, scale: 1, opacity: 1 });
        } else {
          gsap.set(card, {
            yPercent: 100,
            y: i * TAB_OFFSET,
            scale: 1,
            opacity: 1,
          });
        }
      });

      const pinDistance = Math.round(window.innerHeight * (total - 1) * 0.9);

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "projects-scroll-pin",
          trigger: pinStage,
          start: "top top",
          end: `+=${pinDistance}`,
          pin: true,
          scrub: 1.0,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const currentStep = Math.min(
              total - 1,
              Math.floor(self.progress * (total - 0.02))
            );
            if (currentStep !== activeIndexRef.current) {
              activeIndexRef.current = currentStep;
              setActiveIndex(currentStep);
            }
          },
        },
      });

      for (let i = 1; i < total; i++) {
        const card = cards[i];
        const startTime = i - 1;

        tl.to(
          card,
          {
            yPercent: 0,
            y: i * TAB_OFFSET,
            ease: "power1.inOut",
            duration: 1.0,
          },
          startTime
        );

        for (let j = 0; j < i; j++) {
          const priorCard = cards[j];
          const priorOverlay = priorCard.querySelector(".card-dim-overlay");
          const depth = i - j;

          const backScale = Math.max(0.92, 1 - depth * 0.02);
          const targetDim = Math.min(0.58, depth * 0.16);

          tl.to(
            priorCard,
            {
              scale: backScale,
              ease: "power1.inOut",
              duration: 1.0,
            },
            startTime
          );

          if (priorOverlay) {
            tl.to(
              priorOverlay,
              {
                opacity: targetDim,
                ease: "power1.inOut",
                duration: 1.0,
              },
              startTime
            );
          }
        }
      }
    }, sectionRef);

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 400);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [isMobileView, reducedMotion, total]);

  // 2. Dynamic 3D Card-Origin Unfolding Animation for Project Details
  const selectedId = selectedProject?.id ?? null;
  useEffect(() => {
    if (!selectedId || !dossierRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = animateDossierOpen(dossierRef.current, laserSeamRef.current);
    return () => {
      tl.kill();
    };
  }, [selectedId]);

  // Lock background Lenis scroll when mobile full-screen dossier overlay is open
  useEffect(() => {
    if (!isMobileView || !selectedId) return;
    lockSmoothScroll();
    return () => {
      unlockSmoothScroll();
    };
  }, [isMobileView, selectedId]);

  const handleCloseDossier = useCallback(() => {
    if (!dossierRef.current || reducedMotion) {
      setSelectedProject(null);
      return;
    }
    animateDossierClose(dossierRef.current, () => {
      setSelectedProject(null);
    });
  }, [reducedMotion]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseDossier();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCloseDossier]);

  const handleFocusProject = useCallback(
    (project: Project, idx: number) => {
      setSelectedProject(project);
      if (isMobileView || reducedMotion) return;

      const { ScrollTrigger } = initGSAP();
      const pinTrigger = ScrollTrigger.getById("projects-scroll-pin");
      if (pinTrigger && total > 1) {
        const targetProgress = idx / (total - 1);
        const targetY = pinTrigger.start + (pinTrigger.end - pinTrigger.start) * targetProgress;
        scrollToTarget(Math.round(targetY), { duration: 0.9 });
      }
    },
    [isMobileView, reducedMotion, total]
  );

  const currentProjectIdx = selectedProject
    ? projects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const handlePrevProject = () => {
    if (currentProjectIdx === -1) return;
    const prevIdx = (currentProjectIdx - 1 + total) % total;
    handleFocusProject(projects[prevIdx], prevIdx);
  };

  const handleNextProject = () => {
    if (currentProjectIdx === -1) return;
    const nextIdx = (currentProjectIdx + 1) % total;
    handleFocusProject(projects[nextIdx], nextIdx);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full bg-[#201C19]"
    >
      <div
        ref={pinStageRef}
        className="relative w-full min-h-screen lg:h-screen lg:overflow-hidden bg-[#201C19] flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8 lg:px-12 select-none"
      >
      {/* Background Anime Autumn Waterfront Skyline */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 w-full h-[120%] -top-[10%] pointer-events-none will-change-transform"
      >
        <Image
          src="/images/projects-autumn-waterfront.jpg"
          alt="Sunset riverfront reflections"
          fill
          sizes="100vw"
          className="object-cover object-center brightness-[0.55] contrast-[1.1]"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-[#201C19] via-[#201C19]/70 to-[#201C19] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(240,163,82,0.14)_0%,transparent_65%)] pointer-events-none" />

      {/* 1. EDITORIAL HEADER */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex items-end justify-between border-b border-[#C96F3B]/25 pb-3">
        <div>
          <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] text-[#F0A352] uppercase font-semibold block mb-0.5">
            Act 03 {"//"} Showcase
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black tracking-tight text-[#F5EFE5] leading-none uppercase">
            PROJECTS<span className="text-[#F0A352]">.</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px]">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => handleFocusProject(p, idx)}
                aria-label={`Inspect ${p.title}`}
                className={`px-2 py-0.5 rounded-full transition-all border ${
                  selectedProject?.id === p.id
                    ? "bg-[#F0A352] text-[#181310] font-bold border-[#F0A352]"
                    : activeIndex === idx
                    ? "bg-[#F0A352]/20 text-[#F0A352] border-[#F0A352]/50"
                    : "bg-[#181310]/60 text-[#F5EFE5]/50 border-white/10 hover:text-[#F5EFE5] hover:border-[#F0A352]/40"
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 font-mono text-xs text-[#F5EFE5]/70">
            <span className="text-[#FFE8B8] font-bold">
              0{activeIndex + 1} <span className="text-[#F5EFE5]/30">/</span> 0{total}
            </span>
            <div className="w-16 sm:w-24 h-[2px] bg-[#2D1E16] rounded-full overflow-hidden border border-[#C96F3B]/25">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-[#C96F3B] to-[#F0A352] w-full origin-left will-change-transform"
                style={{ transform: "scaleX(0.2)" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. CENTER STAGE */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex items-center justify-center my-auto overflow-visible">
        {isMobileView || reducedMotion ? (
          <div className="flex flex-col gap-6 w-full py-6">
            {projects.map((project: Project, index: number) => (
              <div key={project.id} className="h-[440px] sm:h-[480px] w-full">
                <ProjectCard
                  project={project}
                  index={index}
                  isSelected={selectedProject?.id === project.id}
                  onSelectProject={setSelectedProject}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center gap-4 lg:gap-6">
            <div
              className={`relative h-[66vh] sm:h-[70vh] md:h-[72vh] max-h-[660px] min-h-[460px] transition-all duration-500 ease-out ${
                selectedProject
                  ? "w-full lg:w-[46%] xl:w-[44%] shrink-0"
                  : "w-full max-w-4xl"
              }`}
            >
              <div
                ref={cardsStageRef}
                className="relative w-full h-full flex items-start justify-center"
                style={{ perspective: "1600px" }}
              >
                {projects.map((project: Project, index: number) => (
                  <div
                    key={project.id}
                    className="stacked-project-card absolute top-0 left-0 right-0 h-[calc(100%-170px)] min-h-[380px] max-h-[490px] flex items-center justify-center will-change-transform"
                    style={{ zIndex: (index + 1) * 10 }}
                  >
                    <ProjectCard
                      project={project}
                      index={index}
                      isSelected={selectedProject?.id === project.id}
                      onSelectProject={(p) => handleFocusProject(p, index)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {selectedProject && (
              <div
                className="fixed lg:relative inset-3 sm:inset-6 lg:inset-auto z-50 lg:z-30 w-auto lg:w-[54%] xl:w-[56%] h-[90dvh] lg:h-[72vh] max-h-[660px] min-h-[460px] flex items-center justify-center pointer-events-auto"
                style={{ perspective: "1400px" }}
              >
                <div
                  onClick={handleCloseDossier}
                  className="lg:hidden absolute inset-0 bg-[#0E0C0A]/85 backdrop-blur-md -m-10"
                />

                <div
                  ref={laserSeamRef}
                  className="hidden lg:block absolute -left-3 top-4 bottom-4 w-[2px] bg-gradient-to-b from-transparent via-[#F0A352] to-transparent origin-top shadow-[0_0_12px_#F0A352] z-40 pointer-events-none"
                />

                <aside
                  ref={dossierRef}
                  aria-label={`Detailed specifications for ${selectedProject.title}`}
                  className="relative w-full h-full rounded-3xl overflow-hidden glass-panel border border-[#F0A352]/50 bg-[#161210]/95 backdrop-blur-xl shadow-[0_30px_70px_rgba(0,0,0,0.95)] flex flex-col justify-between p-5 sm:p-7 z-30"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F0A352] to-transparent opacity-80" />

                  <div className="dossier-spec-item flex items-center justify-between border-b border-[#C96F3B]/30 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#F0A352] text-[#181310]">
                        0{currentProjectIdx + 1} {"//"} 0{total}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-[#F0A352] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse inline-block" />
                        Live Dossier
                      </span>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2">
                      <div className="flex items-center border border-[#C96F3B]/35 rounded-full overflow-hidden bg-[#201C19]/80 mr-1 sm:mr-2">
                        <button
                          onClick={handlePrevProject}
                          aria-label="Previous exhibit"
                          className="px-2 py-1 text-[#F5EFE5]/70 hover:text-[#F0A352] hover:bg-[#281F1B] transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[9px] font-mono text-[#F5EFE5]/40 px-1">|</span>
                        <button
                          onClick={handleNextProject}
                          aria-label="Next exhibit"
                          className="px-2 py-1 text-[#F5EFE5]/70 hover:text-[#F0A352] hover:bg-[#281F1B] transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={handleCloseDossier}
                        aria-label="Close project dossier"
                        className="group/close p-1.5 sm:p-2 rounded-full bg-[#201C19] border border-[#C96F3B]/35 text-[#F5EFE5]/70 hover:text-[#181310] hover:bg-[#F0A352] hover:border-[#F0A352] transition-all shadow-sm"
                      >
                        <X className="w-4 h-4 transition-transform group-hover/close:rotate-90" />
                      </button>
                    </div>
                  </div>

                  <div
                    data-lenis-prevent
                    className="flex-1 overflow-y-auto py-3 space-y-4 pr-1 custom-scrollbar"
                  >
                    <div className="dossier-spec-item">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-[#FFE8B8]/75 uppercase px-2 py-0.5 rounded bg-[#2D1E16] border border-[#C96F3B]/25">
                          {selectedProject.category}
                        </span>
                        <span className="text-[10px] font-mono text-[#F0A352] px-2 py-0.5 rounded bg-[#F0A352]/10 border border-[#F0A352]/30">
                          {selectedProject.role || "Lead Creative Technologist"}
                        </span>
                        <span className="text-[10px] font-mono text-[#F5EFE5]/50 ml-auto">
                          {selectedProject.year}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-[#F5EFE5] tracking-tight">
                        {selectedProject.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F5EFE5]/85 font-sans font-light leading-relaxed mt-1.5">
                        {selectedProject.description}
                      </p>
                    </div>

                    {selectedProject.metrics && selectedProject.metrics.length > 0 && (
                      <div className="dossier-spec-item grid grid-cols-3 gap-2">
                        {selectedProject.metrics.map((metric, i) => (
                          <div
                            key={i}
                            className="p-2 sm:p-2.5 rounded-xl bg-[#201C19]/90 border border-[#C96F3B]/30 flex flex-col justify-center text-center hover:border-[#F0A352] transition-colors"
                          >
                            <span className="text-xs sm:text-base font-mono font-bold text-[#F0A352] tracking-tight">
                              {metric.value}
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-mono text-[#F5EFE5]/60 uppercase tracking-wider mt-0.5">
                              {metric.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedProject.highlights && selectedProject.highlights.length > 0 && (
                      <div className="dossier-spec-item p-3 sm:p-3.5 rounded-2xl bg-[#201C19]/70 border border-[#C96F3B]/25">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#F0A352] flex items-center gap-1.5 mb-2">
                          <Cpu className="w-3 h-3 text-[#F0A352]" />
                          Architecture Highlights
                        </span>
                        <ul className="space-y-1.5">
                          {selectedProject.highlights.map((highlight, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] sm:text-xs text-[#F5EFE5]/85 flex items-start gap-2 leading-relaxed"
                            >
                              <span className="text-[#F0A352] mt-0.5 text-xs">◆</span>
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="dossier-spec-item">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#F5EFE5]/50 block mb-1.5">
                        Integrated Technologies
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-mono text-[#F5EFE5] bg-[#281F1B] border border-[#C96F3B]/30 shadow-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="dossier-spec-item flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-[#C96F3B]/30">
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 text-xs font-mono text-[#F5EFE5]/90 hover:text-[#F0A352] px-4 py-2.5 rounded-xl bg-[#201C19] border border-[#C96F3B]/30 hover:border-[#F0A352] transition-colors shadow-sm min-h-[44px]"
                      >
                        <GithubIcon className="w-4 h-4" />
                        <span>Inspect Repo</span>
                      </a>
                    )}

                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 text-xs font-mono font-bold text-[#181310] bg-gradient-to-r from-[#F0A352] to-[#FFE8B8] hover:brightness-110 px-5 py-2.5 rounded-full transition-all duration-300 shadow-md shadow-[#F0A352]/25 sm:ml-auto min-h-[44px]"
                      >
                        <span>Launch Project</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* Mobile Dossier Modal */}
        {(isMobileView || reducedMotion) && selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0C0A]/85 backdrop-blur-xl">
            <div className="absolute inset-0" onClick={handleCloseDossier} />
            <aside
              ref={dossierRef}
              aria-label={`Detailed specifications for ${selectedProject.title}`}
              className="relative w-full max-h-[88dvh] rounded-3xl overflow-hidden glass-panel border border-[#F0A352]/50 bg-[#161210]/95 shadow-2xl flex flex-col justify-between p-5 z-20"
            >
              <div className="flex items-center justify-between border-b border-[#C96F3B]/30 pb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#F0A352] text-[#181310]">
                  0{currentProjectIdx + 1} {"//"} 0{total}
                </span>
                <button
                  onClick={handleCloseDossier}
                  aria-label="Close project dossier"
                  className="p-2 rounded-full bg-[#201C19] border border-[#C96F3B]/35 text-[#F5EFE5]/80"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div data-lenis-prevent className="flex-1 overflow-y-auto py-4 space-y-4 custom-scrollbar">
                <div>
                  <span className="text-[10px] font-mono text-[#F0A352] uppercase">
                    {selectedProject.category} · {selectedProject.year}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#F5EFE5] mt-1">
                    {selectedProject.title}
                  </h3>
                  <p className="text-xs text-[#F5EFE5]/85 font-light leading-relaxed mt-2">
                    {selectedProject.description}
                  </p>
                </div>

                {selectedProject.highlights && (
                  <ul className="space-y-1.5 p-3 rounded-2xl bg-[#201C19]/75 border border-[#C96F3B]/25">
                    {selectedProject.highlights.map((highlight, idx) => (
                      <li key={idx} className="text-xs text-[#F5EFE5]/85 flex items-start gap-2">
                        <span className="text-[#F0A352]">◆</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#C96F3B]/30">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-mono text-[#F5EFE5] px-4 py-2.5 rounded-xl bg-[#201C19] border border-[#C96F3B]/30"
                  >
                    <GithubIcon className="w-4 h-4" />
                    <span>Repo</span>
                  </a>
                )}
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-mono font-bold text-[#181310] bg-[#F0A352] px-4 py-2.5 rounded-xl"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* 4. MINIMAL BOTTOM BAR */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between text-[11px] font-mono text-[#F5EFE5]/45 pt-3 border-t border-[#C96F3B]/15">
        <span className="text-[#F0A352]/75">
          0{total} Architectural Exhibits {"//"} Staggered Lenis Cascade
        </span>
        <span className="tracking-wider hidden sm:inline">
          Click any card tab to deploy specs
        </span>
      </div>
      </div>
    </section>
  );
}
