"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { initGSAP } from "@/lib/animations";

export default function CinematicWorld3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const { ScrollTrigger } = initGSAP();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x201c19, 0.0034);

    let width = window.innerWidth;
    let height = window.innerHeight;

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1500);

    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const isConstrainedDevice =
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (deviceMemory !== undefined && deviceMemory <= 4);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    const getPixelRatio = () =>
      Math.min(window.devicePixelRatio || 1, isConstrainedDevice ? 0.9 : 1.25);
    renderer.setPixelRatio(getPixelRatio());
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // Continuous 3D Camera Flight Path across all 7 Acts
    const cameraWaypoints = [
      new THREE.Vector3(0, 14, 70),       // Prologue: Hero
      new THREE.Vector3(18, 10, 20),      // Transition 1
      new THREE.Vector3(-12, 4, -45),     // Act 01: About
      new THREE.Vector3(8, 18, -115),     // Transition 2
      new THREE.Vector3(22, 12, -185),    // Act 02: Skills
      new THREE.Vector3(-6, 6, -265),     // Transition 3
      new THREE.Vector3(-18, 5, -345),    // Act 03: Projects
      new THREE.Vector3(14, 8, -430),     // Act 04: Journey
      new THREE.Vector3(-10, 6, -500),    // Act 05: Certifications
      new THREE.Vector3(0, 4, -565),      // Act 06: Contact
    ];

    const lookWaypoints = [
      new THREE.Vector3(0, 8, -20),
      new THREE.Vector3(5, 6, -40),
      new THREE.Vector3(-15, 3, -100),
      new THREE.Vector3(15, 12, -165),
      new THREE.Vector3(30, 10, -245),
      new THREE.Vector3(-12, 5, -325),
      new THREE.Vector3(-10, 8, -405),
      new THREE.Vector3(18, 7, -490),
      new THREE.Vector3(-8, 5, -560),
      new THREE.Vector3(0, 4, -630),
    ];

    const cameraCurve = new THREE.CatmullRomCurve3(cameraWaypoints, false, "catmullrom", 0.3);
    const lookCurve = new THREE.CatmullRomCurve3(lookWaypoints, false, "catmullrom", 0.3);

    const ambientLight = new THREE.AmbientLight(0xf5efe5, 0.75);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xf0a352, 2.2);
    sunLight.position.set(40, 60, 40);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xc96f3b, 1.4);
    rimLight.position.set(-50, 30, -50);
    scene.add(rimLight);

    const textureLoader = new THREE.TextureLoader();

    const zones = [
      { img: "/images/hero-autumn-city.jpg", pos: new THREE.Vector3(0, 10, -15), scale: [120, 70] },
      { img: "/images/about-autumn-garden.jpg", pos: new THREE.Vector3(-15, 4, -85), scale: [110, 65] },
      { img: "/images/skills-autumn-pavilion.jpg", pos: new THREE.Vector3(26, 12, -225), scale: [125, 75] },
      { img: "/images/projects-autumn-waterfront.jpg", pos: new THREE.Vector3(-12, 8, -385), scale: [130, 75] },
      { img: "/images/journey-autumn-train.jpg", pos: new THREE.Vector3(18, 8, -485), scale: [120, 70] },
      { img: "/images/contact-autumn-twilight.jpg", pos: new THREE.Vector3(0, 5, -615), scale: [125, 75] },
    ];

    const zoneMaterials: THREE.MeshBasicMaterial[] = [];
    const zoneGeometries: THREE.PlaneGeometry[] = [];

    zones.forEach((zone) => {
      textureLoader.load(zone.img, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const geom = new THREE.PlaneGeometry(zone.scale[0], zone.scale[1]);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.88,
          fog: true,
        });
        zoneGeometries.push(geom);
        zoneMaterials.push(mat);
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.copy(zone.pos);
        scene.add(mesh);
      });
    });

    // Foreground Portal Beams along the flight spline
    const beamGeo = new THREE.BoxGeometry(2.5, 30, 2.5);
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x392820,
      roughness: 0.7,
      metalness: 0.2,
    });
    const crossGeo = new THREE.BoxGeometry(32, 2.5, 2.5);

    const beamPositions = [
      new THREE.Vector3(12, 10, 15),
      new THREE.Vector3(-8, 6, -30),
      new THREE.Vector3(16, 14, -140),
      new THREE.Vector3(-10, 7, -295),
      new THREE.Vector3(12, 8, -425),
      new THREE.Vector3(-8, 6, -520),
    ];

    beamPositions.forEach((pos) => {
      const group = new THREE.Group();
      const p1 = new THREE.Mesh(beamGeo, beamMat);
      p1.position.set(-14, 0, 0);
      const p2 = new THREE.Mesh(beamGeo, beamMat);
      p2.position.set(14, 0, 0);
      const top = new THREE.Mesh(crossGeo, beamMat);
      top.position.set(0, 14, 0);
      group.add(p1, p2, top);
      group.position.copy(pos);
      scene.add(group);
    });

    // 3D Swirling Golden Ember / Maple Dust Particles
    const particleCount = isConstrainedDevice ? 48 : 84;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const pColor1 = new THREE.Color("#F0A352");
    const pColor2 = new THREE.Color("#C96F3B");
    const pColor3 = new THREE.Color("#FFE8B8");

    for (let i = 0; i < particleCount; i++) {
      const t = Math.random();
      const point = cameraCurve.getPoint(t);

      positions[i * 3] = point.x + (Math.random() - 0.5) * 64;
      positions[i * 3 + 1] = point.y + (Math.random() - 0.5) * 44;
      positions[i * 3 + 2] = point.z + (Math.random() - 0.5) * 64;

      const cChoice = Math.random();
      const c = cChoice > 0.65 ? pColor1 : cChoice > 0.25 ? pColor2 : pColor3;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pCanvas = document.createElement("canvas");
    pCanvas.width = 32;
    pCanvas.height = 32;
    const pCtx = pCanvas.getContext("2d");
    if (pCtx) {
      const grad = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.4, "rgba(240,163,82,0.82)");
      grad.addColorStop(1, "rgba(201,111,59,0)");
      pCtx.fillStyle = grad;
      pCtx.beginPath();
      pCtx.arc(16, 16, 16, 0, Math.PI * 2);
      pCtx.fill();
    }
    const particleTex = new THREE.CanvasTexture(pCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 2.3,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Scroll Progress State (1:1 synced to Lenis via ScrollTrigger without extra scrub lag)
    const scrollObj = { progress: 0 };
    const st = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollObj.progress = self.progress;
      },
    });

    // Subtle pointer parallax offset for living 3D depth
    let pointerNormX = 0;
    let pointerNormY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerNormX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(getPixelRatio());
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Pre-allocated scratch objects (zero GC churn per frame)
    const targetCamPos = new THREE.Vector3();
    const targetLookPos = new THREE.Vector3();
    const currentCamPos = new THREE.Vector3().copy(cameraWaypoints[0]);
    const currentLookPos = new THREE.Vector3().copy(lookWaypoints[0]);
    const targetFogColor = new THREE.Color();
    const targetSunColor = new THREE.Color();

    let currentT = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let elapsedTime = 0;
    let lastNow = performance.now();
    let animationId: number;
    let pageVisible = !document.hidden;
    const targetFrameInterval = isConstrainedDevice ? 1000 / 45 : 0;
    let lastRender = 0;

    const handleVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) {
        lastNow = performance.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const animate = (now: number) => {
      animationId = requestAnimationFrame(animate);
      if (!pageVisible) return;
      if (targetFrameInterval && now - lastRender < targetFrameInterval) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      lastRender = now;
      elapsedTime += dt;

      // Framerate-independent exponential damping
      const scrollAlpha = 1 - Math.exp(-8.5 * dt);
      const camAlpha = 1 - Math.exp(-10 * dt);
      const ptrAlpha = 1 - Math.exp(-4.5 * dt);
      const colorAlpha = 1 - Math.exp(-3.5 * dt);

      currentT += (scrollObj.progress - currentT) * scrollAlpha;
      const clampedT = Math.max(0, Math.min(0.999, currentT));

      cameraCurve.getPointAt(clampedT, targetCamPos);
      lookCurve.getPointAt(clampedT, targetLookPos);

      smoothPtrX += (pointerNormX - smoothPtrX) * ptrAlpha;
      smoothPtrY += (pointerNormY - smoothPtrY) * ptrAlpha;

      const swayX = Math.sin(elapsedTime * 0.75) * 0.45 + smoothPtrX * 1.4;
      const swayY = Math.cos(elapsedTime * 0.55) * 0.3 - smoothPtrY * 0.9;

      currentCamPos.lerp(targetCamPos, camAlpha);
      currentLookPos.lerp(targetLookPos, camAlpha);

      camera.position.set(
        currentCamPos.x + swayX,
        currentCamPos.y + swayY,
        currentCamPos.z
      );
      camera.lookAt(
        currentLookPos.x + smoothPtrX * 1.8,
        currentLookPos.y - smoothPtrY * 1.1,
        currentLookPos.z
      );

      // Smoothly transition atmosphere lighting across the scroll flight
      if (clampedT < 0.35) {
        targetFogColor.setHSL(0.08, 0.42, 0.12);
        targetSunColor.setHSL(0.1, 0.82, 0.6);
      } else if (clampedT < 0.75) {
        targetFogColor.setHSL(0.05, 0.5, 0.1);
        targetSunColor.setHSL(0.06, 0.9, 0.55);
      } else {
        targetFogColor.setHSL(0.72, 0.25, 0.1);
        targetSunColor.setHSL(0.7, 0.6, 0.5);
      }
      if (scene.fog) {
        scene.fog.color.lerp(targetFogColor, colorAlpha);
      }
      sunLight.color.lerp(targetSunColor, colorAlpha);

      // Framerate-independent particle drift
      particles.position.y -= 2.1 * dt;
      if (particles.position.y < -40) {
        particles.position.y = 15;
      }
      particles.rotation.y += 0.036 * dt;

      renderer.render(scene, camera);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      st.kill();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      crossGeo.dispose();
      zoneGeometries.forEach((g) => g.dispose());
      zoneMaterials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden w-full h-full"
      aria-hidden="true"
    />
  );
}
