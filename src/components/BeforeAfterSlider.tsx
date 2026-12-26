"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";

interface BeforeAfterSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  aspectRatioClass?: string;
  className?: string;
}

/**
 * BeforeAfterSlider — Luxury Clinical Outcome Comparison Slider
 *
 * Architecture & Interaction:
 * - Direct DOM/ref manipulation during drag for zero-latency 60/120fps tracking.
 * - Hairline vertical divider with architectural micro-notch handle.
 * - Persistent, restrained BEFORE / AFTER labels.
 * - Multi-input: pointer capture (mouse/touch) + full keyboard accessibility (ArrowLeft, ArrowRight, Home, End).
 * - Clean focus rings and WCAG-conscious contrast.
 */
export default function BeforeAfterSlider({
  beforeLabel = "BEFORE",
  afterLabel = "AFTER",
  beforeContent,
  afterContent,
  aspectRatioClass = "aspect-[16/11]",
  className = "",
}: BeforeAfterSliderProps) {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeLayerRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const currentPosRef = useRef<number>(50);

  // Directly update DOM elements during drag for peak compositor performance
  const setVisualPosition = useCallback((percentage: number) => {
    currentPosRef.current = percentage;
    if (beforeLayerRef.current) {
      beforeLayerRef.current.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${percentage}%`;
    }
    if (containerRef.current) {
      containerRef.current.setAttribute("aria-valuenow", String(Math.round(percentage)));
    }
  }, []);

  // Update position from pointer clientX
  const updateFromClientX = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const offsetX = clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
      setVisualPosition(percentage);
    },
    [setVisualPosition]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Pointer already released
    }
    // Synchronize React state when dragging ends
    setSliderPos(currentPosRef.current);
  };

  // Keyboard accessibility
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let newPos = currentPosRef.current;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      newPos = Math.max(0, currentPosRef.current - 5);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      newPos = Math.min(100, currentPosRef.current + 5);
    } else if (e.key === "Home") {
      e.preventDefault();
      newPos = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      newPos = 100;
    } else {
      return;
    }

    setVisualPosition(newPos);
    setSliderPos(newPos);
  };

  // Initial setup
  useEffect(() => {
    setVisualPosition(sliderPos);
  }, [setVisualPosition, sliderPos]);

  return (
    <div
      ref={containerRef}
      role="slider"
      aria-label="Clinical before and after outcome slider. Use left and right arrow keys to adjust comparison."
      aria-valuenow={Math.round(sliderPos)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`group relative w-full ${aspectRatioClass} overflow-hidden border border-[#141312]/10 select-none cursor-ew-resize touch-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#141312] ${className}`}
    >
      {/* ── AFTER LAYER (Base, 100% width) ────────────────────────── */}
      <div className="absolute inset-0 w-full h-full bg-[#FAF5EE]">
        {afterContent}
      </div>

      {/* ── BEFORE LAYER (Clipped overlay) ────────────────────────── */}
      <div
        ref={beforeLayerRef}
        className="absolute inset-0 w-full h-full bg-[#EDE5DA] overflow-hidden"
        style={{
          clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
        }}
      >
        {beforeContent}
      </div>

      {/* ── RESTRAINED FLOATING LABELS ─────────────────────────────── */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <span className="px-2.5 py-1 bg-[#141312]/80 text-[12px] text-[#FBF9F5] uppercase tracking-[0.14em] font-medium rounded-[1px]">
          {beforeLabel}
        </span>
      </div>

      <div className="absolute top-4 right-4 z-10 pointer-events-none">
        <span className="px-2.5 py-1 bg-[#141312]/80 text-[12px] text-[#FBF9F5] uppercase tracking-[0.14em] font-medium rounded-[1px]">
          {afterLabel}
        </span>
      </div>

      {/* ── THIN VERTICAL DIVIDER & ARCHITECTURAL HANDLE ──────────── */}
      <div
        ref={dividerRef}
        className="absolute top-0 bottom-0 z-20 pointer-events-none"
        style={{ left: `${sliderPos}%` }}
      >
        {/* Hairline vertical divider line */}
        <div className="absolute top-0 bottom-0 -left-[0.75px] w-[1.5px] bg-[#FBF9F5] shadow-[0_0_8px_rgba(20,19,18,0.25)]" />

        {/* Subtle architectural handle with dual precision grooves */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-11 rounded-[1px] bg-[#FBF9F5] border border-[#141312]/20 shadow-[0_4px_14px_rgba(20,19,18,0.12)] flex items-center justify-center gap-[3px] text-[#141312] transition-transform duration-150 group-hover:scale-105"
        >
          <div className="w-[1px] h-3 bg-[#141312]/40" />
          <div className="w-[1px] h-3 bg-[#141312]/40" />
        </div>
      </div>
    </div>
  );
}
