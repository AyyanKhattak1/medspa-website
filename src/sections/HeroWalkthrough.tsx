"use client";

import React, { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useWalkthroughHero } from "@/motion/useWalkthroughHero";

const HeroImageScene = dynamic(() => import("@/scenes/hero/HeroImageScene"), {
  ssr: false,
  loading: () => null,
});

class FinalImageBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * HeroWalkthrough — Frame-Sequence Scrubbed Cinematic Clinic Walkthrough
 *
 * Architecture:
 * - Outer scroll track: 220svh (desktop) / 150svh (mobile)
 * - Sticky viewport: position: sticky, top: 0, height: 100svh, overflow: clip
 * - Frame renderer: High-performance 2D <canvas> rendering 121 discrete JPEG frames
 * - Overlays: ambient tonal grade, left editorial scrim, top navbar scrim
 * - Typography: absolute inset-0, anchored in lower-left safe region
 * - Master GSAP timeline synchronizes frame scrubbing and text choreography
 */
export default function HeroWalkthrough() {
  const heroRef = useRef<HTMLElement>(null);
  const walkthroughVisualRef = useRef<HTMLDivElement>(null);
  const finalVisualRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finalProgressRef = useRef(0);
  const textState1Ref = useRef<HTMLDivElement>(null);
  const textState2Ref = useRef<HTMLDivElement>(null);
  const textState3Ref = useRef<HTMLDivElement>(null);
  const textState4Ref = useRef<HTMLDivElement>(null);
  const [finalEffectActive, setFinalEffectActive] = useState(false);
  const [finalCanvasReady, setFinalCanvasReady] = useState(false);

  const handleFinalEffectActiveChange = useCallback((active: boolean) => {
    setFinalEffectActive(active);
    if (!active) setFinalCanvasReady(false);
  }, []);

  const handleFinalCanvasReady = useCallback(() => {
    setFinalCanvasReady(true);
  }, []);

  useWalkthroughHero({
    heroRef,
    walkthroughVisualRef,
    finalVisualRef,
    canvasRef,
    finalProgressRef,
    textState1Ref,
    textState2Ref,
    textState3Ref,
    textState4Ref,
    onFinalEffectActiveChange: handleFinalEffectActiveChange,
  });

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Clinic walkthrough"
      className="relative w-full"
      style={{ height: "220svh" }}
    >
      {/* ── Sticky immersive viewport: 100svh, CSS sticky owns the stage ── */}
      <div
        className="sticky top-0 w-full h-[100svh] overflow-clip select-none bg-[#141312]"
        style={{ height: "100svh" }}
      >
        {/* ── Layer 0: Frame-Sequence Canvas Scrubber ──────────────────────── */}
        <div
          ref={walkthroughVisualRef}
          className="absolute inset-0 z-0 will-change-[opacity,transform]"
        >
          <Image
            src="/hero-walkthrough/frame-0001.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover object-center"
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        <div
          ref={finalVisualRef}
          aria-hidden="true"
          className="hero-final-visual absolute inset-0 z-[5] pointer-events-none overflow-hidden"
        >
          <Image
            src="/images/hero/hero-03.webp"
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover object-center"
          />
          <FinalImageBoundary>
            <div
              className={`absolute inset-0 w-full h-full pointer-events-none ${
                finalCanvasReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <HeroImageScene
                scrollRef={finalProgressRef}
                onReady={handleFinalCanvasReady}
                singleImage
                textureSrc="/images/hero/hero-03.webp"
                activityRootMargin="0px"
                active={finalEffectActive}
                className="hero-final-webgl"
              />
            </div>
          </FinalImageBoundary>
        </div>

        {/* ── Layer 10: Ambient warm-dark tonal overlay ────────────────────── */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(160deg, rgba(20,19,18,0.40) 0%, rgba(20,19,18,0.10) 50%, rgba(20,19,18,0.28) 100%)",
          }}
        />

        {/* ── Layer 12: Left editorial feathered scrim ─────────────────────── */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[12] pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, rgba(20,19,18,0.45) 0%, rgba(20,19,18,0.16) 40%, transparent 70%)",
          }}
        />

        {/* ── Layer 14: Top navbar gradient scrim ──────────────────────────── */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-32 z-[14] pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, rgba(20,19,18,0.55) 0%, rgba(20,19,18,0.15) 65%, transparent 100%)",
          }}
        />

        {/* ── Layer 20: Typography States ──────────────────────────────────── */}
        <div
          className="hero-ink absolute inset-0 z-20 pointer-events-none w-full h-full max-w-[1720px] mx-auto px-[20px] sm:px-[4.5vw] lg:px-[5vw]"
          style={{ left: 0, right: 0 }}
        >
          {/* ── State 1: ÉLAN / AESTHETICS (0.00–0.20) ────────────────────────── */}
          <div
            ref={textState1Ref}
            className="hero-state hero-state-1 absolute left-[clamp(20px,5vw,80px)] right-[20px] bottom-[7vh] sm:bottom-[8vh] pointer-events-none"
            style={{ willChange: "opacity, transform, filter" }}
          >
            <div className="max-w-[45vw] sm:max-w-[38vw]">
              <h1 className="hero-display font-display-grotesk font-bold text-[#141312] uppercase m-0">
                <span className="hero-line"><span data-hero-line>Élan</span></span>
              </h1>
              <p className="mt-5 sm:mt-6 text-[12px] sm:text-[13px] uppercase tracking-[0.2em] font-medium text-[#141312]">
                Medical Aesthetics
              </p>
            </div>

          </div>

          {/* ── State 2: PERSONALIZED AESTHETIC MEDICINE (0.20–0.44) ──────────── */}
          <div
            ref={textState2Ref}
            className="hero-state hero-state-2 absolute left-[clamp(20px,5vw,80px)] bottom-[7vh] sm:bottom-[8vh] max-w-[90vw] sm:max-w-[75vw] pointer-events-none"
            aria-hidden="true"
            style={{ willChange: "opacity, transform, filter" }}
          >
            <div className="flex items-center gap-x-3 mb-3 sm:mb-4">
              <span className="w-8 h-[1px] bg-[#141312]/45" />
              <span className="text-[12px] uppercase tracking-[0.22em] text-[#141312] font-medium">
                Aesthetic Medicine
              </span>
            </div>
            <h2 className="hero-display font-display-grotesk font-bold tracking-[-0.04em] leading-[0.92] text-[#141312] uppercase">
              <span className="hero-line"><span data-hero-line>Personalized</span></span>
              <span className="hero-line"><span data-hero-line>Aesthetic Medicine.</span></span>
            </h2>
          </div>

          {/* ── State 3: CARE, DESIGNED AROUND YOU. (0.44–0.70) ──────────────── */}
          <div
            ref={textState3Ref}
            className="hero-state hero-state-3 absolute left-[clamp(20px,5vw,80px)] bottom-[7vh] sm:bottom-[8vh] max-w-[90vw] sm:max-w-[65vw] pointer-events-none"
            aria-hidden="true"
            style={{ willChange: "opacity, transform, filter" }}
          >
            <div className="flex items-center gap-x-3 mb-3 sm:mb-4">
              <span className="w-8 h-[1px] bg-[#141312]/45" />
              <span className="text-[12px] uppercase tracking-[0.22em] text-[#141312] font-medium">
                Philosophy & Care
              </span>
            </div>
            <h2 className="hero-display font-display-grotesk font-bold tracking-[-0.04em] leading-[0.90] text-[#141312] uppercase">
              <span className="hero-line text-[0.62em] leading-[0.95]"><span data-hero-line>Care,</span></span>
              <span className="hero-line"><span data-hero-line>Designed Around</span></span>
              <span className="hero-line"><span data-hero-line>You.</span></span>
            </h2>
            <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#141312] leading-[1.65] tracking-[-0.01em] max-w-xs sm:max-w-md">
              Use your consultation to discuss what you have noticed, ask questions, and understand the options available.
            </p>
          </div>

          {/* ── State 4: BEGIN WITH A CONSULTATION. (0.70–0.94) ──────────────── */}
          <div
            ref={textState4Ref}
            className="hero-state hero-state-4 absolute left-[clamp(20px,5vw,80px)] bottom-[7vh] sm:bottom-[8vh] max-w-[90vw] sm:max-w-[70vw] pointer-events-none"
            aria-hidden="true"
            style={{ willChange: "opacity, transform, filter" }}
          >
            <div className="flex items-center gap-x-3 mb-3 sm:mb-4">
              <span className="w-8 h-[1px] bg-[#141312]/45" />
              <span className="text-[12px] uppercase tracking-[0.22em] text-[#141312] font-medium">
                Élan · Consultation Journey
              </span>
            </div>
            <h2 className="hero-display hero-display-cta font-display-grotesk font-bold tracking-[-0.04em] leading-[0.90] text-[#141312] uppercase mb-6 sm:mb-8">
              <span className="hero-line"><span data-hero-line>Begin With</span></span>
              <span className="hero-line"><span data-hero-line>A Consultation.</span></span>
            </h2>
            <a
              data-hero-final-cta
              href="#essentials"
              className="hero-cta inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] font-medium text-[#141312] pointer-events-auto"
            >
              Know What to Expect →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
