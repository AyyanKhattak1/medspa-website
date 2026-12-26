"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Methodology.module.css";

gsap.registerPlugin(ScrollTrigger);

const MethodologyScene = dynamic(
  () => import("@/scenes/methodology/MethodologyScene"),
  { ssr: false, loading: () => null }
);

interface Stage {
  id: "assess" | "design" | "refine";
  number: string;
  title: string;
  descriptor: string;
}

const STAGES: Stage[] = [
  {
    id: "assess",
    number: "01",
    title: "Assess",
    descriptor: "Understand before intervention.",
  },
  {
    id: "design",
    number: "02",
    title: "Design",
    descriptor: "Shape a plan around proportion and intent.",
  },
  {
    id: "refine",
    number: "03",
    title: "Refine",
    descriptor: "Execute with precision and restraint.",
  },
];

const STAGE_PROGRESS = [0.13, 0.535, 0.9];

function activeStageForProgress(progress: number) {
  if (progress < 0.335) return 0;
  if (progress < 0.735) return 1;
  return 2;
}

class MethodologyCanvasBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function Methodology() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const renderSceneRef = useRef<(() => void) | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [entered, setEntered] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncPreferences = () => {
      const isCompact = compactQuery.matches;
      const shouldReduce = motionQuery.matches;
      setCompact(isCompact);
      setReducedMotion(shouldReduce);

      if (isCompact || shouldReduce) {
        progressRef.current = 1;
        activeIndexRef.current = 2;
        setActiveIndex(2);
      }
    };

    syncPreferences();
    compactQuery.addEventListener("change", syncPreferences);
    motionQuery.addEventListener("change", syncPreferences);

    return () => {
      compactQuery.removeEventListener("change", syncPreferences);
      motionQuery.removeEventListener("change", syncPreferences);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [compact, reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || compact || reducedMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        renderSceneRef.current?.();
        const nextIndex = activeStageForProgress(self.progress);

        if (nextIndex !== activeIndexRef.current) {
          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
        }
      },
    });

    return () => trigger.kill();
  }, [compact, reducedMotion]);

  const scrollToStage = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;

    const sectionTop =
      section.getBoundingClientRect().top +
      (window.scrollY || document.documentElement.scrollTop);
    const scrollDistance = section.offsetHeight - window.innerHeight;

    window.scrollTo({
      top: sectionTop + STAGE_PROGRESS[index] * scrollDistance,
      behavior: "smooth",
    });
  }, []);

  if (compact || reducedMotion) {
    return (
      <StaticMethodology
        sectionRef={sectionRef}
        progressRef={progressRef}
        compact={compact}
      />
    );
  }

  return (
    <section
      ref={sectionRef}
      id="methodology"
      aria-label="Clinical methodology"
      className={styles.section}
      data-entered={entered ? "true" : "false"}
    >
      <div className={styles.sticky}>
        <div className={styles.layout}>
          <div className={styles.textColumn}>
            <p className={styles.eyebrow}>Our Methodology</p>

            <div className={styles.stageViewport} aria-live="polite">
              {STAGES.map((stage, index) => {
                const state =
                  index === activeIndex
                    ? styles.stageActive
                    : index < activeIndex
                      ? styles.stagePast
                      : styles.stageFuture;

                return (
                  <div
                    key={stage.id}
                    className={`${styles.stagePanel} ${state}`}
                    aria-hidden={index !== activeIndex}
                    data-stage-panel={stage.id}
                  >
                    <p className={styles.stageNumber}>
                      {stage.number} / {stage.title}
                    </p>
                    <h2 className={styles.stageTitle}>{stage.title}</h2>
                    <p className={styles.stageDescriptor}>{stage.descriptor}</p>
                  </div>
                );
              })}
            </div>

            <ol className={styles.stageNavigation} aria-label="Methodology stages">
              {STAGES.map((stage, index) => (
                <li key={stage.id}>
                  <button
                    type="button"
                    className={`${styles.stageButton} ${
                      index === activeIndex ? styles.stageButtonActive : ""
                    }`}
                    onClick={() => scrollToStage(index)}
                    aria-current={index === activeIndex ? "step" : undefined}
                    data-methodology-stage={stage.id}
                    data-active={index === activeIndex ? "true" : "false"}
                  >
                    <span className={styles.navNumber}>{stage.number}</span>
                    <span className={styles.navRule} aria-hidden="true" />
                    <span className={styles.navTitle}>{stage.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.sceneColumn} data-methodology-scene>
            <MethodologyCanvasBoundary>
              <MethodologyScene
                progressRef={progressRef}
                renderRequestRef={renderSceneRef}
              />
            </MethodologyCanvasBoundary>
          </div>
        </div>
      </div>
    </section>
  );
}

function StaticMethodology({
  sectionRef,
  progressRef,
  compact,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  progressRef: React.MutableRefObject<number>;
  compact: boolean;
}) {
  return (
    <section
      ref={sectionRef}
      id="methodology"
      aria-label="Clinical methodology"
      className={styles.staticSection}
    >
      <div className={styles.staticInner}>
        <p className={styles.eyebrow}>Our Methodology</p>

        <div className={styles.staticGrid}>
          <div className={styles.staticContent}>
            <h2 className={styles.staticHeading}>Assess. Design. Refine.</h2>

            <ol className={styles.staticStages}>
              {STAGES.map((stage) => (
                <li key={stage.id} className={styles.staticStage}>
                  <p className={styles.stageNumber}>
                    {stage.number} / {stage.title}
                  </p>
                  <h3>{stage.title}</h3>
                  <p>{stage.descriptor}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.staticScene} data-methodology-scene>
            <MethodologyCanvasBoundary>
              <MethodologyScene
                progressRef={progressRef}
                staticMode
                simplified={compact}
              />
            </MethodologyCanvasBoundary>
          </div>
        </div>
      </div>
    </section>
  );
}
