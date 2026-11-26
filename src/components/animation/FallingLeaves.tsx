"use client";

import React, { useEffect, useRef } from "react";

interface Leaf {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  angle: number;
  angleSpeed: number;
  oscillationSpeed: number;
  oscillationOffset: number;
  color: string;
  opacity: number;
  flipSpeed: number;
  flipAngle: number;
}

interface WindRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  isLight: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const AUTUMN_COLORS = [
  "#C96F3B",
  "#9E472D",
  "#D97736",
  "#E89844",
  "#B34D28",
  "#777957",
  "#F0A352",
  "#FFAA44",
];

function createEmberSprite(coreColor: string, glowColor: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 32;
  sprite.height = 32;
  const sCtx = sprite.getContext("2d");
  if (sCtx) {
    const grad = sCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.35, glowColor);
    grad.addColorStop(1, "rgba(240, 163, 82, 0)");
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(16, 16, 16, 0, Math.PI * 2);
    sCtx.fill();
  }
  return sprite;
}

export default function FallingLeaves() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const isConstrainedDevice =
      window.innerWidth < 768 ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (deviceMemory !== undefined && deviceMemory <= 4);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isConstrainedDevice ? 1 : 1.5);

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };
    resizeCanvas();

    window.addEventListener("resize", resizeCanvas, { passive: true });

    // Pre-rendered ember sprites replace costly per-particle canvas shadowBlur
    const amberSprite = createEmberSprite("rgba(240, 163, 82, 1)", "rgba(240, 163, 82, 0.55)");
    const creamSprite = createEmberSprite("rgba(255, 232, 184, 1)", "rgba(240, 163, 82, 0.45)");

    let prevMouseX = -1000;
    let prevMouseY = -1000;
    let mouseVx = 0;
    let mouseVy = 0;
    let lastMouseMoveTime = performance.now();

    const ribbons: WindRibbon[] = [];
    const shockwaves: Shockwave[] = [];

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let cx = 0;
      let cy = 0;
      if ("touches" in e && e.touches.length > 0) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else if ("clientX" in e) {
        cx = (e as MouseEvent).clientX;
        cy = (e as MouseEvent).clientY;
      }

      const now = performance.now();
      const dtMs = Math.max(1, now - lastMouseMoveTime);
      lastMouseMoveTime = now;

      if (prevMouseX !== -1000) {
        mouseVx = ((cx - prevMouseX) / dtMs) * 16;
        mouseVy = ((cy - prevMouseY) / dtMs) * 16;
      }

      prevMouseX = cx;
      prevMouseY = cy;

      const speed = Math.hypot(mouseVx, mouseVy);
      if (
        speed > 4 &&
        ribbons.length < (isConstrainedDevice ? 10 : 32) &&
        Math.random() < (isConstrainedDevice ? 0.3 : 0.6)
      ) {
        ribbons.push({
          x: cx + (Math.random() - 0.5) * 12,
          y: cy + (Math.random() - 0.5) * 12,
          vx: mouseVx * 0.14 + (Math.random() - 0.5) * 1.4,
          vy: mouseVy * 0.14 - Math.random() * 1.1,
          life: 0,
          maxLife: Math.random() * 0.35 + 0.3,
          size: Math.random() * 3.5 + 3.0,
          alpha: 0.85,
          isLight: Math.random() <= 0.4,
        });
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      let cx = 0;
      let cy = 0;
      if ("touches" in e && e.touches.length > 0) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else if ("clientX" in e) {
        cx = (e as MouseEvent).clientX;
        cy = (e as MouseEvent).clientY;
      }

      if (cx <= 0 && cy <= 0) return;

      shockwaves.push({
        x: cx,
        y: cy,
        radius: 5,
        maxRadius: isConstrainedDevice ? 90 : 140,
        alpha: 0.75,
      });

      const burstCount = isConstrainedDevice ? 6 : 12;
      for (let b = 0; b < burstCount; b++) {
        const angle = (b / burstCount) * Math.PI * 2 + Math.random() * 0.4;
        const vel = Math.random() * 3 + 2;
        ribbons.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * vel,
          vy: Math.sin(angle) * vel,
          life: 0,
          maxLife: Math.random() * 0.3 + 0.25,
          size: Math.random() * 4.0 + 3.5,
          alpha: 0.9,
          isLight: b % 2 !== 0,
        });
      }

      const impulseRadius = isConstrainedDevice ? 150 : 220;
      leaves.forEach((leaf) => {
        const dx = leaf.x - cx;
        const dy = leaf.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < impulseRadius && dist > 1) {
          const force = (1 - dist / impulseRadius) * 6.5;
          leaf.speedX += (dx / dist) * force;
          leaf.speedY += (dy / dist) * force - 1.5;
          leaf.angleSpeed += (Math.random() - 0.5) * 0.08;
        }
      });
    };

    const handleSummonGust = () => {
      leaves.forEach((leaf) => {
        const dir = Math.random() > 0.5 ? 1 : -1;
        leaf.speedX += dir * (Math.random() * 6 + 4);
        leaf.speedY = -Math.random() * 4 - 2;
        leaf.angleSpeed += dir * 0.06;
      });
      const count = isConstrainedDevice ? 12 : 26;
      for (let s = 0; s < count; s++) {
        ribbons.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 6,
          vy: -Math.random() * 4 - 1,
          life: 0,
          maxLife: 0.55,
          size: Math.random() * 4.5 + 3.5,
          alpha: 0.9,
          isLight: s % 3 === 0,
        });
      }
    };

    window.addEventListener("summon-gust", handleSummonGust);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });

    const targetCount = isConstrainedDevice ? 7 : 18;
    let leafIdCounter = 0;

    const createLeaf = (initialRandomY = false): Leaf => ({
      id: leafIdCounter++,
      x: Math.random() * (width + 80) - 40,
      y: initialRandomY ? Math.random() * height : -40 - Math.random() * 80,
      size: Math.random() * 7 + 13,
      speedX: (Math.random() - 0.5) * 1.2,
      speedY: Math.random() * 1.1 + 0.9,
      angle: Math.random() * Math.PI * 2,
      angleSpeed: (Math.random() - 0.5) * 0.03,
      oscillationSpeed: Math.random() * 0.02 + 0.015,
      oscillationOffset: Math.random() * Math.PI * 2,
      color: AUTUMN_COLORS[Math.floor(Math.random() * AUTUMN_COLORS.length)],
      opacity: Math.random() * 0.35 + 0.65,
      flipSpeed: Math.random() * 0.03 + 0.02,
      flipAngle: Math.random() * Math.PI,
    });

    const leaves: Leaf[] = Array.from({ length: targetCount }, () => createLeaf(true));

    const drawMapleLeaf = (
      context: CanvasRenderingContext2D,
      size: number,
      color: string,
      opacity: number,
      flipAngle: number
    ) => {
      context.save();
      const scaleX = Math.cos(flipAngle);
      context.scale(scaleX, 1);
      context.globalAlpha = opacity;
      context.fillStyle = color;

      context.beginPath();
      context.moveTo(0, -size);
      context.bezierCurveTo(size * 0.3, -size * 0.8, size * 0.5, -size * 0.5, size * 0.8, -size * 0.4);
      context.bezierCurveTo(size * 0.5, -size * 0.1, size * 0.7, size * 0.3, size * 0.5, size * 0.6);
      context.bezierCurveTo(size * 0.2, size * 0.4, size * 0.1, size * 0.7, 0, size * 0.9);
      context.bezierCurveTo(-size * 0.1, size * 0.7, -size * 0.2, size * 0.4, -size * 0.5, size * 0.6);
      context.bezierCurveTo(-size * 0.7, size * 0.3, -size * 0.5, -size * 0.1, -size * 0.8, -size * 0.4);
      context.bezierCurveTo(-size * 0.5, -size * 0.5, -size * 0.3, -size * 0.8, 0, -size);
      context.closePath();
      context.fill();

      context.strokeStyle = "rgba(40, 28, 22, 0.55)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(0, size * 0.4);
      context.lineTo(0, size * 1.15);
      context.stroke();

      context.restore();
    };

    let elapsed60 = 0; // Normalized 60fps tick time for consistent physics across 60/120/144Hz
    let lastNow = performance.now();
    let lastRender = 0;
    let pageVisible = !document.hidden;
    const targetFrameInterval = isConstrainedDevice ? 1000 / 45 : 0;

    const handleVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) {
        lastNow = performance.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const render = (now: number) => {
      animationFrameId = requestAnimationFrame(render);
      if (!pageVisible) return;
      if (targetFrameInterval && now - lastRender < targetFrameInterval) return;

      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      const frameScale = dtSec * 60; // 1.0 at 60Hz, 0.5 at 120Hz -> identical smooth motion
      lastNow = now;
      lastRender = now;
      elapsed60 += frameScale;

      ctx.clearRect(0, 0, width, height);

      const damping = Math.pow(0.88, frameScale);
      mouseVx *= damping;
      mouseVy *= damping;

      // 0. Amber shockwave rings
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.radius += (isConstrainedDevice ? 4 : 5.5) * frameScale;
        sw.alpha = (1 - sw.radius / sw.maxRadius) * 0.75;
        if (sw.radius >= sw.maxRadius || sw.alpha <= 0) {
          shockwaves.splice(s, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = sw.alpha;
          ctx.strokeStyle = "#F0A352";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 1. Golden wind embers using pre-rendered sprites
      for (let r = ribbons.length - 1; r >= 0; r--) {
        const rb = ribbons[r];
        rb.x += rb.vx * frameScale;
        rb.y += rb.vy * frameScale;
        rb.life += dtSec;
        rb.alpha = (1 - rb.life / rb.maxLife) * 0.85;

        if (rb.life >= rb.maxLife || rb.alpha <= 0) {
          ribbons.splice(r, 1);
        } else {
          const sprite = rb.isLight ? creamSprite : amberSprite;
          const d = rb.size * 2;
          ctx.save();
          ctx.globalAlpha = rb.alpha;
          ctx.drawImage(sprite, rb.x - rb.size, rb.y - rb.size, d, d);
          ctx.restore();
        }
      }

      // 2. Natural maple leaf drift
      const naturalBreeze = Math.sin(elapsed60 * 0.02) * 0.6;
      const leafDrag = Math.pow(0.96, frameScale);
      const leafVertDrag = Math.pow(0.98, frameScale);

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];

        leaf.x +=
          (leaf.speedX +
            naturalBreeze +
            Math.sin(elapsed60 * leaf.oscillationSpeed + leaf.oscillationOffset) * 0.7) *
          frameScale;
        leaf.y += leaf.speedY * frameScale;
        leaf.angle += leaf.angleSpeed * frameScale;
        leaf.flipAngle += leaf.flipSpeed * frameScale;

        leaf.speedX *= leafDrag;
        if (leaf.speedY > 2.2) leaf.speedY *= leafVertDrag;

        if (leaf.y > height + 45 || leaf.x < -60 || leaf.x > width + 60) {
          leaf.y = -30 - Math.random() * 60;
          leaf.x = Math.random() * (width + 60) - 30;
          leaf.speedY = Math.random() * 1.2 + 0.9;
          leaf.speedX = (Math.random() - 0.5) * 1.4;
          leaf.angle = Math.random() * Math.PI * 2;
          leaf.color = AUTUMN_COLORS[Math.floor(Math.random() * AUTUMN_COLORS.length)];
        }

        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        drawMapleLeaf(ctx, leaf.size, leaf.color, leaf.opacity, leaf.flipAngle);
        ctx.restore();
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("summon-gust", handleSummonGust);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("touchmove", handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-20 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
