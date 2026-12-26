"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface CredibilityItem {
  coordinate: string;
  category: string;
  value: React.ReactNode;
  label: string;
  offsetClass: string;
}

const ITEMS: CredibilityItem[] = [
  {
    coordinate: "01",
    category: "LISTEN",
    value: (
      <div className="flex items-baseline">
        <span className="font-display-grotesk text-5xl sm:text-6xl lg:text-[4.25rem] xl:text-[4.85rem] font-bold tracking-[-0.05em] leading-[0.88] text-[#141312]">
          Your
        </span>
        <span className="font-display-grotesk text-xl sm:text-2xl lg:text-[1.75rem] text-[#8C867D] font-normal tracking-[-0.03em] ml-2">
          Goals
        </span>
      </div>
    ),
    label: "Begin with what matters",
    offsetClass: "lg:pt-0",
  },
  {
    coordinate: "02",
    category: "QUESTIONS",
    value: (
      <div className="flex items-baseline">
        <span className="font-display-grotesk text-5xl sm:text-6xl lg:text-[4.25rem] xl:text-[4.85rem] font-bold tracking-[-0.05em] leading-[0.88] text-[#141312]">
          Ask
        </span>
        <span className="font-display-grotesk text-3xl sm:text-4xl lg:text-[2.85rem] text-[#8C867D] font-light tracking-[-0.04em] ml-0.5">
          Freely
        </span>
      </div>
    ),
    label: "Make room for clarity",
    offsetClass: "lg:pt-4",
  },
  {
    coordinate: "03",
    category: "OPTIONS",
    value: (
      <div className="flex flex-col">
        <span className="font-display-grotesk text-3xl sm:text-4xl lg:text-[2.15rem] xl:text-[2.55rem] font-bold tracking-[-0.045em] leading-[0.88] text-[#141312] uppercase">
          Understand
        </span>
        <span className="font-display-grotesk text-3xl sm:text-4xl lg:text-[2.15rem] xl:text-[2.55rem] font-bold tracking-[-0.045em] leading-[0.88] text-[#141312] uppercase">
          Clearly
        </span>
      </div>
    ),
    label: "Information before decisions",
    offsetClass: "lg:pt-1",
  },
  {
    coordinate: "04",
    category: "CHOICE",
    value: (
      <div className="flex flex-col">
        <span className="font-display-grotesk text-xl sm:text-2xl lg:text-[1.65rem] xl:text-[1.95rem] font-bold tracking-[-0.045em] leading-[0.92] text-[#141312] uppercase whitespace-nowrap">
          Decide
        </span>
      </div>
    ),
    label: "At your own pace",
    offsetClass: "lg:pt-5",
  },
];

/**
 * Credibility — Section 2 (Directly below Hero)
 *
 * Restrained Kinetic Proof Strip:
 * 1. Entry Animation:
 *    - ScaleX reveal of top and bottom architectural hairlines.
 *    - ScaleY reveal of vertical column dividers.
 *    - Staggered left-to-right uncover (01 -> 04): micro-label slide-up,
 *      large value vertical unmasking via overflow clip (y: 105% -> 0),
 *      and lower descriptor reveal. Runs once per page session.
 * 2. Interactive Column System (Desktop):
 *    - Active column expands smoothly to ~29.5% width; other columns contract to ~23.5%.
 *    - Total strip width strictly conserved at 100% without layout shift.
 *    - Main value lifts (-5px, 1.01x scale), architectural accent line extends to 32px.
 *    - Adjacent dividers darken to frame the active proof point.
 *    - Shared warm tonal wash (rgba(216, 205, 191, 0.14)) glides beneath the active column.
 * 3. Restrained Pointer Depth:
 *    - Subtle cursor response (max ±2.5px translation, ±0.4deg tilt) via GSAP quickTo.
 * 4. Keyboard Accessibility:
 *    - Focus-visible mirrors hover interaction; full escape/reset handling.
 * 5. Full Mobile & Reduced-Motion Graceful Degradation.
 */
export default function Credibility() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const topRuleRef = useRef<HTMLDivElement>(null);
  const bottomRuleRef = useRef<HTMLDivElement>(null);
  const sharedTrackRef = useRef<HTMLDivElement>(null);

  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopDividersRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const containerEl = containerRef.current;
    if (!sectionEl || !containerEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let activeIndex = -1;

    // Depth QuickTo setters per column
    const quickX: (gsap.QuickToFunc | null)[] = [];
    const quickY: (gsap.QuickToFunc | null)[] = [];
    const quickRotX: (gsap.QuickToFunc | null)[] = [];
    const quickRotY: (gsap.QuickToFunc | null)[] = [];

    const ctx = gsap.context(() => {
      // Initialize quickTo for restrained pointer depth on active column
      colRefs.current.forEach((col, idx) => {
        if (!col) return;
        const depthTarget = col.querySelector<HTMLElement>(
          "[data-cred-depth-target]"
        );
        if (depthTarget) {
          quickX[idx] = gsap.quickTo(depthTarget, "x", {
            duration: 0.35,
            ease: "power2.out",
          });
          quickY[idx] = gsap.quickTo(depthTarget, "y", {
            duration: 0.35,
            ease: "power2.out",
          });
          quickRotX[idx] = gsap.quickTo(depthTarget, "rotationX", {
            duration: 0.35,
            ease: "power2.out",
          });
          quickRotY[idx] = gsap.quickTo(depthTarget, "rotationY", {
            duration: 0.35,
            ease: "power2.out",
          });
        }
      });

      if (prefersReducedMotion) {
        // Reduced motion: instantaneous appearance, no depth or expansion
        gsap.set(
          [
            topRuleRef.current,
            bottomRuleRef.current,
            "[data-cred-divider]",
            "[data-cred-micro]",
            "[data-cred-value-inner]",
            "[data-cred-desc]",
          ],
          {
            scaleX: 1,
            scaleY: 1,
            y: 0,
            opacity: 1,
            clearProps: "transform",
          }
        );
        return;
      }

      // ── Main Entry Timeline (Plays once per page session) ─────────────────
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top 82%",
          once: true,
        },
      });

      // 1. Horizontal framing rules expand from left (FIRST)
      tl.fromTo(
        [topRuleRef.current, bottomRuleRef.current],
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          ease: "power3.inOut",
          stagger: 0.08,
        }
      );

      // 2. Vertical dividers draw downward
      const allDividers = sectionEl.querySelectorAll<HTMLElement>(
        "[data-cred-divider]"
      );
      tl.fromTo(
        allDividers,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.75,
          ease: "power2.out",
          stagger: 0.05,
        },
        "-=0.45"
      );

      // 3. Staggered Column Reveals (01 -> 02 -> 03 -> 04)
      colRefs.current.forEach((col, i) => {
        if (!col) return;
        const micro = col.querySelector<HTMLElement>("[data-cred-micro]");
        const valueInner = col.querySelector<HTMLElement>(
          "[data-cred-value-inner]"
        );
        const desc = col.querySelector<HTMLElement>("[data-cred-desc]");

        const colStartTime = 0.55 + i * 0.09;

        if (micro) {
          tl.fromTo(
            micro,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.52, ease: "power3.out" },
            colStartTime
          );
        }

        if (valueInner) {
          // Large value uncovers through vertical overflow clipping
          tl.fromTo(
            valueInner,
            { y: "105%" },
            { y: "0%", duration: 0.82, ease: "power4.out" },
            colStartTime + 0.05
          );
        }

        if (desc) {
          tl.fromTo(
            desc,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
            colStartTime + 0.15
          );
        }
      });

      // Clear entry transform overrides after sequence to unlock interactive hover states
      tl.eventCallback("onComplete", () => {
        colRefs.current.forEach((col) => {
          if (!col) return;
          const valueInner = col.querySelector<HTMLElement>(
            "[data-cred-value-inner]"
          );
          const desc = col.querySelector<HTMLElement>("[data-cred-desc]");
          const micro = col.querySelector<HTMLElement>("[data-cred-micro]");
          if (valueInner) gsap.set(valueInner, { clearProps: "transform" });
          if (desc) gsap.set(desc, { clearProps: "transform,opacity" });
          if (micro) gsap.set(micro, { clearProps: "transform,opacity" });
        });
      });
    }, sectionEl);

    // ── Interactive Column System (Desktop Only) ──────────────────────────
    function setActiveColumn(idx: number) {
      if (prefersReducedMotion || window.innerWidth < 1024) return;
      if (activeIndex === idx) return;
      activeIndex = idx;

      const cols = colRefs.current;
      const targetCol = cols[idx];
      if (!targetCol) return;

      // 1. Column flex-grow & contrast balance
      // Active: ~29.5% (1.18 / 4.0), Inactive: ~23.5% (0.94 / 4.0)
      cols.forEach((col, i) => {
        if (!col) return;
        const isTarget = i === idx;
        gsap.to(col, {
          flexGrow: isTarget ? 1.18 : 0.94,
          opacity: isTarget ? 1.0 : 0.74,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
          onUpdate: isTarget
            ? () => {
                if (sharedTrackRef.current) {
                  sharedTrackRef.current.style.left = `${targetCol.offsetLeft}px`;
                  sharedTrackRef.current.style.width = `${targetCol.offsetWidth}px`;
                }
              }
            : undefined,
        });

        // 2. Column micro-interactions: lift, line extension, text contrast
        const valueEl = col.querySelector<HTMLElement>(
          "[data-cred-value-inner]"
        );
        const lineEl = col.querySelector<HTMLElement>("[data-cred-line]");
        const coords = col.querySelectorAll<HTMLElement>("[data-cred-coord]");
        const descEl = col.querySelector<HTMLElement>("[data-cred-desc]");

        if (valueEl) {
          gsap.to(valueEl, {
            y: isTarget ? -5 : 0,
            scale: isTarget ? 1.01 : 1.0,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        }

        if (lineEl) {
          gsap.to(lineEl, {
            width: isTarget ? 32 : 14,
            backgroundColor: isTarget
              ? "rgba(20, 19, 18, 0.45)"
              : "rgba(20, 19, 18, 0.20)",
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
        }

        coords.forEach((c) => {
          gsap.to(c, {
            color: isTarget ? "#141312" : "#5A5650",
            duration: 0.35,
            overwrite: "auto",
          });
        });

        if (descEl) {
          gsap.to(descEl, {
            color: isTarget ? "#141312" : "#5A5650",
            duration: 0.35,
            overwrite: "auto",
          });
        }
      });

      // 3. Shared Warm Tonal Wash positioning & reveal
      if (sharedTrackRef.current) {
        sharedTrackRef.current.style.left = `${targetCol.offsetLeft}px`;
        sharedTrackRef.current.style.width = `${targetCol.offsetWidth}px`;
        gsap.to(sharedTrackRef.current, {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      // 4. Adjacent Divider darkening
      desktopDividersRef.current.forEach((div, divIdx) => {
        if (!div) return;
        const isAdjacent = divIdx === idx - 1 || divIdx === idx;
        gsap.to(div, {
          opacity: isAdjacent ? 0.32 : 0.10,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    }

    function resetColumns() {
      if (prefersReducedMotion || window.innerWidth < 1024) return;
      activeIndex = -1;

      const cols = colRefs.current;
      cols.forEach((col, idx) => {
        if (!col) return;
        gsap.to(col, {
          flexGrow: 1.0,
          opacity: 1.0,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
        });

        const valueEl = col.querySelector<HTMLElement>(
          "[data-cred-value-inner]"
        );
        const lineEl = col.querySelector<HTMLElement>("[data-cred-line]");
        const coords = col.querySelectorAll<HTMLElement>("[data-cred-coord]");
        const descEl = col.querySelector<HTMLElement>("[data-cred-desc]");

        if (valueEl) {
          gsap.to(valueEl, {
            y: 0,
            scale: 1.0,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        }

        if (lineEl) {
          gsap.to(lineEl, {
            width: 14,
            backgroundColor: "rgba(20, 19, 18, 0.20)",
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
        }

        coords.forEach((c) => {
          gsap.to(c, {
            color: "#5A5650",
            duration: 0.35,
            overwrite: "auto",
          });
        });

        if (descEl) {
          gsap.to(descEl, {
            color: "#5A5650",
            duration: 0.35,
            overwrite: "auto",
          });
        }

        quickX[idx]?.(0);
        quickY[idx]?.(0);
        quickRotX[idx]?.(0);
        quickRotY[idx]?.(0);
      });

      if (sharedTrackRef.current) {
        gsap.to(sharedTrackRef.current, {
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      desktopDividersRef.current.forEach((div) => {
        if (!div) return;
        gsap.to(div, {
          opacity: 0.12,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    }

    // Attach interaction handlers to columns
    const cleanupFns: (() => void)[] = [];

    colRefs.current.forEach((col, idx) => {
      if (!col) return;

      const onEnter = () => setActiveColumn(idx);
      const onMove = (e: MouseEvent) => {
        if (prefersReducedMotion || window.innerWidth < 1024) return;
        const rect = col.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        quickX[idx]?.(normX * 2.5);
        quickY[idx]?.(normY * 1.8);
        quickRotX[idx]?.(-normY * 0.4);
        quickRotY[idx]?.(normX * 0.5);
      };
      const onFocus = () => setActiveColumn(idx);

      col.addEventListener("mouseenter", onEnter);
      col.addEventListener("mousemove", onMove);
      col.addEventListener("focus", onFocus);

      cleanupFns.push(() => {
        col.removeEventListener("mouseenter", onEnter);
        col.removeEventListener("mousemove", onMove);
        col.removeEventListener("focus", onFocus);
      });
    });

    const onContainerLeave = () => resetColumns();
    const onContainerBlur = (e: FocusEvent) => {
      if (!containerEl.contains(e.relatedTarget as Node)) {
        resetColumns();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") resetColumns();
    };

    containerEl.addEventListener("mouseleave", onContainerLeave);
    containerEl.addEventListener("focusout", onContainerBlur);
    containerEl.addEventListener("keydown", onKeyDown);

    const onResize = () => {
      if (window.innerWidth < 1024) {
        resetColumns();
      }
    };
    window.addEventListener("resize", onResize);

    return () => {
      ctx.revert();
      cleanupFns.forEach((fn) => fn());
      containerEl.removeEventListener("mouseleave", onContainerLeave);
      containerEl.removeEventListener("focusout", onContainerBlur);
      containerEl.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Consultation principles"
      className="relative w-full bg-[#FBF9F5] py-20 sm:py-24 lg:py-28 overflow-hidden select-none"
    >
      <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16">
        {/* Top Architectural Framing Line */}
        <div
          ref={topRuleRef}
          data-cred-rule-top
          className="w-full h-[1px] bg-[#141312]/12 origin-left will-change-transform"
        />

        {/* 4-Column Architectural Kinetic Stage Container */}
        <div
          ref={containerRef}
          className="relative w-full flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-row min-h-[220px]"
        >
          {/* Shared Warm Tonal Wash Track for Active Column (Desktop Only) */}
          <div
            ref={sharedTrackRef}
            className="hidden lg:block absolute top-0 bottom-0 pointer-events-none z-0 transition-[left,width] duration-75"
            style={{
              backgroundColor: "rgba(216, 205, 191, 0.14)", // Warm champagne/linen wash from DESIGN.md
              opacity: 0,
              willChange: "left, width, opacity",
            }}
            aria-hidden="true"
          />

          {/* Vertical & Horizontal Dividers for Tablet (2x2 grid) */}
          <div
            data-cred-divider
            className="hidden sm:block lg:hidden absolute top-0 bottom-0 left-1/2 w-[1px] bg-[#141312]/10 origin-top pointer-events-none"
            aria-hidden="true"
          />
          <div
            data-cred-divider
            className="hidden sm:block lg:hidden absolute left-0 right-0 top-1/2 h-[1px] bg-[#141312]/10 origin-left pointer-events-none"
            aria-hidden="true"
          />

          {ITEMS.map((item, idx) => (
            <div
              key={item.coordinate}
              ref={(el) => {
                colRefs.current[idx] = el;
              }}
              tabIndex={0}
              role="region"
              aria-label={`${item.coordinate} / ${item.category}, ${item.label}`}
              className={`cred-col relative z-10 flex flex-col justify-between py-8 sm:py-10 lg:py-12 px-6 sm:px-7 lg:px-6 xl:px-8 cursor-default select-none border-b border-[#141312]/10 sm:border-b-0 outline-none focus-visible:ring-1 focus-visible:ring-[#141312]/25 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F5] lg:flex-1 lg:min-w-0 ${
                idx === ITEMS.length - 1 ? "border-b-0" : ""
              } ${item.offsetClass}`}
              style={{
                flex: "1 1 0%",
                minWidth: 0,
              }}
            >
              {/* Right Divider for Desktop (Between cols 0-1, 1-2, 2-3) */}
              {idx < ITEMS.length - 1 && (
                <div
                  ref={(el) => {
                    desktopDividersRef.current[idx] = el;
                  }}
                  data-cred-divider
                  className="hidden lg:block absolute top-0 bottom-0 right-0 w-[1px] bg-[#141312] opacity-[0.12] origin-top pointer-events-none will-change-[opacity,transform]"
                  aria-hidden="true"
                />
              )}

              {/* Depth & Interaction Target */}
              <div
                data-cred-depth-target
                className="h-full flex flex-col justify-between will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Top Editorial Coordinate Header */}
                <div
                  data-cred-micro
                  className="flex items-center space-x-2.5 mb-6 sm:mb-8 lg:mb-10 will-change-transform"
                >
                  <span
                    data-cred-coord
                    className="text-xs tracking-[0.16em] font-medium text-[#5A5650] transition-colors duration-300"
                  >
                    {item.coordinate}
                  </span>
                  <span
                    data-cred-coord
                    className="text-[12px] tracking-[0.14em] font-medium text-[#5A5650] transition-colors duration-300"
                  >
                    / {item.category}
                  </span>
                  <span
                    data-cred-line
                    className="w-3.5 h-[1px] bg-[#141312]/20 transition-all duration-500 ease-out will-change-[width,background-color]"
                  />
                </div>

                {/* Graphic Value & Microtype Label */}
                <div>
                  {/* Clipped Large Value Container */}
                  <div className="overflow-hidden py-1">
                    <div
                      data-cred-value-inner
                      className="will-change-transform origin-left"
                    >
                      {item.value}
                    </div>
                  </div>

                  {/* Clipped Restrained Uppercase Microtype Label */}
                  <div className="overflow-hidden mt-4 sm:mt-5">
                    <p
                      data-cred-desc
                      className="text-xs uppercase tracking-[0.14em] font-medium text-[#5A5650] will-change-transform transition-colors duration-300"
                    >
                      {item.label}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Architectural Framing Line */}
        <div
          ref={bottomRuleRef}
          data-cred-rule-bottom
          className="w-full h-[1px] bg-[#141312]/12 origin-left will-change-transform"
        />
      </div>
    </section>
  );
}
