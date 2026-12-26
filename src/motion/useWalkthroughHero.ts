"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useWalkthroughHero
 *
 * Drives the deterministic Canvas Frame-Sequence Walkthrough Scrubber:
 * - Replaces video.currentTime seeking with 121 pre-extracted JPEG frames
 * - Zero decoder stalls, zero video keyframe seeking artifacts
 * - Immediate frame 0 paint + progressive windowed preloading with image.decode()
 * - Single 2D canvas with DPR capped at 1.25 and object-fit: cover math
 * - Lightweight RAF loop active only while scrubbing/settling; stops completely when idle
 * - Paused master GSAP typography timeline directly driven by the same normalized scroll progress
 * - Perfectly deterministic forward and reverse scrub
 */

export interface WalkthroughRefs {
  heroRef: React.RefObject<HTMLElement | null>;
  walkthroughVisualRef: React.RefObject<HTMLDivElement | null>;
  finalVisualRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  finalProgressRef: React.MutableRefObject<number>;
  textState1Ref: React.RefObject<HTMLDivElement | null>;
  textState2Ref: React.RefObject<HTMLDivElement | null>;
  textState3Ref: React.RefObject<HTMLDivElement | null>;
  textState4Ref: React.RefObject<HTMLDivElement | null>;
  onFinalEffectActiveChange?: (active: boolean) => void;
}

const TOTAL_FRAMES = 121;

const getFramePath = (index: number): string => {
  const frameNumber = String(index + 1).padStart(4, "0");
  return `/hero-walkthrough/frame-${frameNumber}.jpg`;
};

export function useWalkthroughHero({
  heroRef,
  walkthroughVisualRef,
  finalVisualRef,
  canvasRef,
  finalProgressRef,
  textState1Ref,
  textState2Ref,
  textState3Ref,
  textState4Ref,
  onFinalEffectActiveChange,
}: WalkthroughRefs) {
  const targetFrameRef = useRef(0);
  const displayFrameRef = useRef(0);
  const isVisibleRef = useRef(true);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const hero = heroRef.current;
    const walkthroughVisual = walkthroughVisualRef.current;
    const finalVisual = finalVisualRef.current;
    const canvas = canvasRef.current;
    if (!hero || !walkthroughVisual || !finalVisual || !canvas) return;

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const frameStep = isMobile ? 2 : 1;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // ── Frame Cache ─────────────────────────────────────────────────────
    const images: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);
    const loadingPromises = new Map<number, Promise<HTMLImageElement>>();

    const loadFrame = (index: number): Promise<HTMLImageElement> => {
      const requestedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
      const idx = Math.min(
        TOTAL_FRAMES - 1,
        Math.round(requestedIndex / frameStep) * frameStep
      );
      if (images[idx]) return Promise.resolve(images[idx]!);
      if (loadingPromises.has(idx)) return loadingPromises.get(idx)!;

      const promise = new Promise<HTMLImageElement>((resolve) => {
        const img = new Image();
        img.src = getFramePath(idx);

        const onDone = () => {
          images[idx] = img;
          loadingPromises.delete(idx);
          resolve(img);
        };

        if (typeof img.decode === "function") {
          img.decode().then(onDone).catch(onDone);
        } else {
          img.onload = onDone;
          img.onerror = onDone;
        }
      });

      loadingPromises.set(idx, promise);
      return promise;
    };

    // ── Preload Strategy ────────────────────────────────────────────────
    // 1. Prioritized window around current target frame
    const preloadWindow = (center: number) => {
      const start = Math.max(0, center - 6);
      const end = Math.min(TOTAL_FRAMES - 1, center + 20);
      for (let i = start; i <= end; i++) {
        if (!images[i] && !loadingPromises.has(i)) {
          loadFrame(i);
        }
      }
    };

    // ── Canvas Cover Renderer ───────────────────────────────────────────
    const renderFrame = (targetIdx: number) => {
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const requestedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIdx));
      const clampedIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.round(requestedIndex / frameStep) * frameStep
      );

      // Use requested frame or fallback to closest loaded frame (prevents flashing)
      let img = images[clampedIdx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let d = 1; d < TOTAL_FRAMES; d++) {
          const prev = clampedIdx - d;
          if (prev >= 0 && images[prev]?.complete && images[prev]!.naturalWidth > 0) {
            img = images[prev];
            break;
          }
          const next = clampedIdx + d;
          if (next < TOTAL_FRAMES && images[next]?.complete && images[next]!.naturalWidth > 0) {
            img = images[next];
            break;
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW === 0 || cssH === 0) return;

      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // object-fit: cover math with centered crop
      const scale = Math.max(cssW / img.naturalWidth, cssH / img.naturalHeight);
      const renderW = img.naturalWidth * scale;
      const renderH = img.naturalHeight * scale;
      const renderX = (cssW - renderW) / 2;
      const renderY = (cssH - renderH) / 2;

      ctx.drawImage(img, renderX, renderY, renderW, renderH);
      ctx.restore();
    };

    // ── Snappy, Low-Latency RAF Loop ─────────────────────────────────────
    let rafId: number | null = null;

    const startRafIfNeeded = () => {
      if (isAnimatingRef.current || !isVisibleRef.current) return;
      isAnimatingRef.current = true;

      const tick = () => {
        if (!isVisibleRef.current) {
          isAnimatingRef.current = false;
          rafId = null;
          return;
        }

        const target = targetFrameRef.current;
        const current = displayFrameRef.current;
        const diff = target - current;

        // Tight snap threshold for immediate 1:1 feel on trackpad/fine scroll
        if (Math.abs(diff) < 0.04) {
          displayFrameRef.current = target;
          renderFrame(target);
          isAnimatingRef.current = false;
          rafId = null;
          return;
        }

        // Snappy interpolation (0.42 factor = ~2-3 frames to settle)
        const step = diff * 0.42;
        const next = Math.abs(step) < 0.35 ? (diff > 0 ? current + 0.35 : current - 0.35) : current + step;
        const nextClamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, next));
        displayFrameRef.current = nextClamped;
        renderFrame(Math.round(nextClamped));

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    // ── Reduced motion fallback ─────────────────────────────────────────
    if (prefersReducedMotion) {
      loadFrame(0).then(() => renderFrame(0));
      hero.style.height = "100svh";

      const s1 = textState1Ref.current;
      if (s1) gsap.set(s1, { autoAlpha: 1, y: 0 });
      [textState2Ref, textState3Ref, textState4Ref].forEach(
        (r) => r.current && gsap.set(r.current, { autoAlpha: 0 })
      );
      return;
    }

    // ── Set outer track height: 220svh desktop, 150svh mobile ───────────
    hero.style.height = isMobile ? "150svh" : "220svh";

    // ── Load Frame 0 immediately and render as soon as decoded ──────────
    loadFrame(0).then(() => {
      renderFrame(0);
    });

    // Preload early entrance batch (frames 1–15)
    for (let i = frameStep; i <= 15; i += frameStep) {
      loadFrame(i);
    }

    // Background idle loader: progressively load remaining frames in small chunks
    let idleTimer: NodeJS.Timeout | null = null;
    let nextIdleIndex = 16;
    const loadNextIdleChunk = () => {
      if (nextIdleIndex >= TOTAL_FRAMES) return;
      const end = Math.min(TOTAL_FRAMES, nextIdleIndex + 6);
      for (let i = nextIdleIndex; i < end; i += frameStep) {
        loadFrame(i);
      }
      nextIdleIndex = end;
      if (nextIdleIndex < TOTAL_FRAMES) {
        idleTimer = setTimeout(loadNextIdleChunk, 120);
      }
    };
    idleTimer = setTimeout(loadNextIdleChunk, 300);

    // ── Master Paused Typography Choreography Timeline ──────────────────
    const s1 = textState1Ref.current;
    const s2 = textState2Ref.current;
    const s3 = textState3Ref.current;
    const s4 = textState4Ref.current;
    const s1Lines = s1?.querySelectorAll("[data-hero-line]");
    const s2Lines = s2?.querySelectorAll("[data-hero-line]");
    const s3Lines = s3?.querySelectorAll("[data-hero-line]");
    const s4Lines = s4?.querySelectorAll("[data-hero-line]");
    const finalCta = s4?.querySelector("[data-hero-final-cta]");

    [s1Lines, s2Lines, s3Lines, s4Lines].forEach((lines) => {
      if (lines?.length) gsap.set(lines, { y: "105%" });
    });

    if (s1) gsap.set(s1, { autoAlpha: 1, y: 0, filter: "blur(10px)" });
    if (s2) gsap.set(s2, { autoAlpha: 0, y: 24, filter: "blur(10px)" });
    if (s3) gsap.set(s3, { autoAlpha: 0, y: 24, filter: "blur(10px)" });
    if (s4) gsap.set(s4, { autoAlpha: 0, y: 24, filter: "blur(10px)" });
    if (finalCta) gsap.set(finalCta, { autoAlpha: 0, y: 8 });
    gsap.set(walkthroughVisual, {
      autoAlpha: 1,
      scale: 1,
      transformOrigin: "center center",
    });
    gsap.set(finalVisual, {
      autoAlpha: 0,
      scale: 1.04,
      transformOrigin: "center center",
    });

    const textTL = gsap.timeline({ paused: true });

    textTL
      .to(
        walkthroughVisual,
        {
          autoAlpha: 0,
          scale: 1.02,
          duration: 0.06,
          ease: "none",
        },
        0.84
      )
      .fromTo(
        finalVisual,
        { autoAlpha: 0, scale: 1.04 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.08,
          ease: "power2.out",
        },
        0.82
      );

    // State 1: 0.00–0.20 (fade out 0.14 -> 0.20)
    if (s1 && s1Lines) {
      textTL
        .to(s1Lines, { y: "0%", duration: 0.10, stagger: 0.08, ease: "power2.out" }, 0)
        .to(s1, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.14, ease: "power2.out" }, 0)
        .to(s1Lines, { y: "-105%", duration: 0.06, stagger: 0.08, ease: "power2.in" }, 0.14)
        .to(s1, { autoAlpha: 0, y: -24, filter: "blur(7px)", duration: 0.06, ease: "power2.in" }, 0.14);
    }

    // State 2: 0.20–0.44 (enter 0.20 -> 0.26, hold to 0.38, exit 0.38 -> 0.44)
    if (s2 && s2Lines) {
      textTL
        .fromTo(
          s2,
          { autoAlpha: 0, y: 24, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.06, ease: "power2.out" },
          0.20
        )
        .fromTo(s2Lines, { y: "105%" }, { y: "0%", duration: 0.055, stagger: 0.015, ease: "power2.out" }, 0.20)
        .to(s2Lines, { y: "-105%", duration: 0.045, stagger: 0.015, ease: "power2.in" }, 0.38)
        .to(s2, { autoAlpha: 1, y: 0, duration: 0.12, ease: "none" }, 0.26)
        .to(s2, { autoAlpha: 0, y: -24, filter: "blur(7px)", duration: 0.06, ease: "power2.in" }, 0.38);
    }

    // State 3: 0.44–0.70 (enter 0.44 -> 0.50, hold to 0.64, exit 0.64 -> 0.70)
    if (s3 && s3Lines) {
      textTL
        .fromTo(
          s3,
          { autoAlpha: 0, y: 24, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.06, ease: "power2.out" },
          0.44
        )
        .fromTo(s3Lines, { y: "105%" }, { y: "0%", duration: 0.05, stagger: 0.02, ease: "power2.out" }, 0.44)
        .to(s3Lines, { y: "-105%", duration: 0.04, stagger: 0.01, ease: "power2.in" }, 0.64)
        .to(s3, { autoAlpha: 1, y: 0, duration: 0.14, ease: "none" }, 0.50)
        .to(s3, { autoAlpha: 0, y: -24, filter: "blur(7px)", duration: 0.06, ease: "power2.in" }, 0.64);
    }

    // State 4: 0.91–1.00 (headline first, CTA at 0.94, then hold through the end)
    if (s4 && s4Lines && finalCta) {
      textTL
        .fromTo(
          s4,
          { autoAlpha: 0, y: 24, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.02, ease: "power2.out" },
          0.91
        )
        .fromTo(
          s4Lines,
          { y: "105%" },
          { y: "0%", duration: 0.035, stagger: 0.025, ease: "power2.out" },
          0.91
        )
        .fromTo(
          finalCta,
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.025, ease: "power2.out" },
          0.94
        )
        .to(s4, { autoAlpha: 1, y: 0, duration: 0.05, ease: "none" }, 0.95);
    }

    // ── Single ScrollTrigger: Direct Progress Reader (NO PINNING) ────────
    let finalEffectActive = false;
    const syncFinalEffect = (progress: number) => {
      finalProgressRef.current = Math.max(
        0,
        Math.min(1, (progress - 0.82) / 0.11)
      );

      const shouldBeActive = progress >= 0.78;
      if (shouldBeActive !== finalEffectActive) {
        finalEffectActive = shouldBeActive;
        onFinalEffectActiveChange?.(shouldBeActive);
      }
    };

    const mainST = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate(self) {
        const p = self.progress;
        // 1. Update master typography timeline synchronously
        textTL.progress(p);
        syncFinalEffect(p);

        // 2. Complete the walkthrough by 82%, then hold its final chair frame.
        const walkthroughProgress = Math.min(p / 0.82, 1);
        const frameIdx = Math.max(
          0,
          Math.min(
            TOTAL_FRAMES - 1,
            Math.round(walkthroughProgress * (TOTAL_FRAMES - 1))
          )
        );
        targetFrameRef.current = frameIdx;

        // 3. Prioritize preloading frames around the target
        preloadWindow(frameIdx);

        // 4. Request canvas draw if frame changed
        startRafIfNeeded();
      },
      onLeave() {
        targetFrameRef.current = TOTAL_FRAMES - 1;
        textTL.progress(1);
        syncFinalEffect(1);
        startRafIfNeeded();
      },
      onLeaveBack() {
        targetFrameRef.current = 0;
        textTL.progress(0);
        syncFinalEffect(0);
        startRafIfNeeded();
      },
    });

    // ── Resize Handler ──────────────────────────────────────────────────
    const handleResize = () => {
      renderFrame(Math.round(displayFrameRef.current));
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // ── IntersectionObserver: Pause RAF when Hero is offscreen ──────────
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          renderFrame(Math.round(displayFrameRef.current));
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          isAnimatingRef.current = false;
        }
      },
      { threshold: 0 }
    );
    observer.observe(hero);

    // ── Cleanup ─────────────────────────────────────────────────────────
    return () => {
      mainST.kill();
      textTL.kill();
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      if (idleTimer) clearTimeout(idleTimer);
      if (rafId) cancelAnimationFrame(rafId);
      isAnimatingRef.current = false;
      onFinalEffectActiveChange?.(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
