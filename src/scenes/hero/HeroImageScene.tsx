"use client";

import React, {
  type MutableRefObject,
  type RefObject,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import { HeroImagePlane } from "./HeroImagePlane";

interface HeroImageSceneProps {
  scrollRef: MutableRefObject<number>;
  className?: string;
  onReady?: () => void;
  singleImage?: boolean;
  textureSrc?: string;
  activityRootMargin?: string;
  active?: boolean;
}

function useCanvasActivity(
  rootRef: RefObject<HTMLDivElement | null>,
  rootMargin: string
) {
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mobileQuery = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreferences = () => {
      setIsMobile(mobileQuery.matches);
      setPrefersReducedMotion(motionQuery.matches);
    };

    syncPreferences();
    mobileQuery.addEventListener("change", syncPreferences);
    motionQuery.addEventListener("change", syncPreferences);

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin, threshold: 0 }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      mobileQuery.removeEventListener("change", syncPreferences);
      motionQuery.removeEventListener("change", syncPreferences);
    };
  }, [rootMargin, rootRef]);

  return { isVisible, isMobile, prefersReducedMotion };
}

/**
 * HeroImageScene — Interactive WebGL Image System
 *
 * Performance characteristics:
 * - Single fullscreen plane quad (2 triangles, 4 vertices)
 * - DPR clamped to [0.9, 1.2] on desktop and [0.75, 1] on mobile
 * - antialias: false (zero MSAA framebuffer allocation)
 * - alpha: false (opaque canvas eliminates browser compositing overhead)
 * - Zero postprocessing stack, zero lights, zero scene graph traversal
 * - Canvas stays preloaded while its render loop runs only for the final transition
 * - Render loop also pauses whenever the hero is outside the viewport
 */
export default function HeroImageScene({
  scrollRef,
  className = "",
  onReady,
  singleImage = false,
  textureSrc,
  activityRootMargin = "100% 0px",
  active = true,
}: HeroImageSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { isVisible, isMobile, prefersReducedMotion } = useCanvasActivity(
    rootRef,
    activityRootMargin
  );

  return (
    <div ref={rootRef} className={`relative w-full h-full overflow-hidden ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={isMobile ? [0.75, 1] : [0.9, 1.2]}
        frameloop={isVisible && !prefersReducedMotion && active ? "always" : "demand"}
        gl={{
          alpha: false,
          antialias: false,
          powerPreference: "high-performance",
          depth: false,
          stencil: false,
        }}
        className="w-full h-full"
      >
        <Suspense fallback={null}>
          <HeroImagePlane
            scrollRef={scrollRef}
            onReady={onReady}
            singleImage={singleImage}
            textureSrc={textureSrc}
            interactive={isVisible && active && !isMobile && !prefersReducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
