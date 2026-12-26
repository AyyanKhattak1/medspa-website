"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** Returns the singleton Lenis instance (created once). */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * useLenis
 *
 * Initialises a single Lenis smooth-scroll instance and ties it to GSAP's
 * requestAnimationFrame ticker so ScrollTrigger receives smooth scroll values.
 *
 * Must be mounted once at the top of the tree (inside RootLayout or page).
 * Safe to call in multiple components — only the first call creates the instance.
 */
export function useLenis() {
  useEffect(() => {
    // Only create once
    if (lenisInstance) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const instance = new Lenis({
      duration: 1.3,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
    });
    lenisInstance = instance;

    // Feed Lenis into GSAP's ticker so ScrollTrigger stays in sync
    const updateLenis = (time: number) => instance.raf(time * 1000);
    const updateScrollTrigger = () => ScrollTrigger.update();
    gsap.ticker.add(updateLenis);
    instance.on("scroll", updateScrollTrigger);

    gsap.ticker.lagSmoothing(0);

    // Images and responsive font metrics can change section heights after the
    // initial effect pass. Refresh once after those layout shifts so native
    // sticky sections and ScrollTrigger start/end positions stay aligned.
    let refreshFrame: number | null = null;
    const refreshScrollTriggers = () => {
      if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = null;
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener("load", refreshScrollTriggers);
    window.addEventListener("resize", refreshScrollTriggers);

    return () => {
      window.removeEventListener("load", refreshScrollTriggers);
      window.removeEventListener("resize", refreshScrollTriggers);
      if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);
      instance.off("scroll", updateScrollTrigger);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      if (lenisInstance === instance) lenisInstance = null;
    };
  }, []);
}
