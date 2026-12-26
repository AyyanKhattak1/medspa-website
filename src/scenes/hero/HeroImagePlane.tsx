"use client";

import React, { type MutableRefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { heroImageVert, heroImageFrag } from "@/shaders/heroImageShaders";

interface HeroImagePlaneProps {
  scrollRef: MutableRefObject<number>;
  onReady?: () => void;
  singleImage?: boolean;
  textureSrc?: string;
  interactive?: boolean;
}

const HERO_TEXTURES = [
  "/images/hero/hero-01.webp",
  "/images/hero/hero-02.webp",
  "/images/hero/hero-03.webp",
] as const;

function configureTexture(texture: THREE.Texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
}

export function HeroImagePlane({
  scrollRef,
  onReady,
  singleImage = false,
  textureSrc = HERO_TEXTURES[0],
  interactive = true,
}: HeroImagePlaneProps) {
  const { viewport, size } = useThree();
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const initialTexture = useLoader(THREE.TextureLoader, textureSrc);
  const deferredTextures = useRef<[THREE.Texture | null, THREE.Texture | null]>([
    null,
    null,
  ]);

  useEffect(() => {
    configureTexture(initialTexture);

    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const loader = new THREE.TextureLoader();
    const readyFrame = window.requestAnimationFrame(() => onReady?.());

    if (singleImage) {
      return () => window.cancelAnimationFrame(readyFrame);
    }

    const loadThirdTexture = () => {
      loader.load(HERO_TEXTURES[2], (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }
        configureTexture(texture);
        deferredTextures.current[1] = texture;
      });
    };

    const loadDeferredTextures = () => {
      loader.load(HERO_TEXTURES[1], (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }
        configureTexture(texture);
        deferredTextures.current[0] = texture;
        loadThirdTexture();
      });
    };

    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(loadDeferredTextures, { timeout: 1200 });
    } else {
      timeoutId = setTimeout(loadDeferredTextures, 250);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(readyFrame);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      deferredTextures.current.forEach((texture) => texture?.dispose());
      deferredTextures.current = [null, null];
    };
  }, [initialTexture, onReady, singleImage]);

  // Mouse tracking refs (smooth interpolation, zero React re-renders)
  const mouseTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const mouseCurrent = useRef(new THREE.Vector2(0.5, 0.5));

  // Dynamic uniform lerp state refs
  const currentDistortion = useRef(0.012);
  const currentGlitch = useRef(0.0);
  const currentRGBShift = useRef(0.0);
  const lastScroll = useRef(0.0);

  // Detect mobile / coarse pointer for performance scaling
  const isMobileRef = useRef(false);
  const prefersReducedMotionRef = useRef(false);
  useEffect(() => {
    isMobileRef.current =
      window.innerWidth < 768 ||
      window.matchMedia("(pointer: coarse)").matches;
    prefersReducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  // Listen for gentle mouse movement
  useEffect(() => {
    if (!interactive) return;

    const handlePointerMove = (e: MouseEvent) => {
      mouseTarget.current.set(
        e.clientX / window.innerWidth,
        1.0 - e.clientY / window.innerHeight
      );
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [interactive]);

  // Construct stable ShaderMaterial uniforms
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTexture1: { value: initialTexture as THREE.Texture },
      uTexture2: { value: initialTexture as THREE.Texture },
      uTransition: { value: 0 },
      uDistortion: { value: 0.012 },
      uGlitch: { value: 0 },
      uRGBShift: { value: 0 },
      uSmear: { value: 0 },
      uBaseFlow: { value: singleImage ? 0 : 0.006 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uImageResolution: { value: new THREE.Vector2(1280.0, 720.0) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialTexture]
  );

  // Synchronize canvas resolution
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uResolution.value.set(
        size.width * Math.min(window.devicePixelRatio, 1.2),
        size.height * Math.min(window.devicePixelRatio, 1.2)
      );
    }
  }, [size]);

  // Frame animation loop — zero React state updates
  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    if (prefersReducedMotionRef.current) {
      mat.uniforms.uDistortion.value = 0;
      mat.uniforms.uGlitch.value = 0;
      mat.uniforms.uRGBShift.value = 0;
      mat.uniforms.uSmear.value = 0;
      mat.uniforms.uTransition.value = 0;
      return;
    }

    const scroll = Math.max(0, Math.min(1, scrollRef.current || 0));

    // Pause heavy shader updates if hero has fully left the viewport
    if (scrollRef.current > 1.05) return;

    // Scroll velocity tracking (triggers momentary digital response)
    const scrollDelta = Math.abs(scroll - lastScroll.current);
    const scrollVel = Math.min(scrollDelta / Math.max(delta, 0.001), 3.0);
    lastScroll.current = scroll;

    // Smooth mouse parallax lerp
    mouseCurrent.current.lerp(mouseTarget.current, 0.06);

    // ─────────────────────────────────────────────────────────────
    // SCROLL SEQUENCE & TEXTURE TRANSITIONS
    // ─────────────────────────────────────────────────────────────
    if (singleImage) {
      const mobileScale = isMobileRef.current ? 0.55 : 1.0;
      const transitionProgress = scroll * scroll * (3.0 - 2.0 * scroll);
      const transitionIntensity = Math.sin(scroll * Math.PI);
      const distortion = transitionIntensity * 0.15 * mobileScale;
      const glitch = transitionIntensity * 0.8 * mobileScale;
      const rgbShift = transitionIntensity * 0.035 * mobileScale;
      const smear = transitionIntensity * 0.025 * mobileScale;

      mat.uniforms.uTexture1.value = initialTexture;
      mat.uniforms.uTexture2.value = initialTexture;
      mat.uniforms.uTransition.value = transitionProgress;
      mat.uniforms.uDistortion.value = distortion;
      mat.uniforms.uGlitch.value = glitch;
      mat.uniforms.uRGBShift.value = rgbShift;
      mat.uniforms.uSmear.value = smear;
      mat.uniforms.uBaseFlow.value = 0;
      mat.uniforms.uProgress.value = scroll;
      mat.uniforms.uMouse.value.copy(mouseCurrent.current);
      mat.uniforms.uTime.value = scroll * 2.4;
      return;
    }

    const texture2 = deferredTextures.current[0] ?? initialTexture;
    const texture3 = deferredTextures.current[1] ?? texture2;
    let activeTex1: THREE.Texture = initialTexture;
    let activeTex2: THREE.Texture = texture2;
    let transProgress = 0.0;
    let transitionIntensity = 0.0;

    if (scroll < 0.525) {
      // Phase 1: Image 1 -> Image 2
      activeTex1 = initialTexture;
      activeTex2 = texture2;

      if (scroll < 0.30) {
        // 0–30%: State 1 — Image 1 idle, slow breathing, subtle displacement
        transProgress = 0.0;
        transitionIntensity = 0.0;
      } else if (scroll > 0.40) {
        // 40–52.5%: Image 2 settled
        transProgress = 1.0;
        transitionIntensity = 0.0;
      } else {
        // 30–40%: Transition 1 — Distort horizontally, brief RGB split, displacement mask reveal
        const t = (scroll - 0.30) / 0.10;
        // Smooth Hermite easing for organic reveal velocity
        transProgress = t * t * (3.0 - 2.0 * t);
        transitionIntensity = Math.sin(t * Math.PI);
      }
    } else {
      // Phase 2: Image 2 -> Image 3
      activeTex1 = texture2;
      activeTex2 = texture3;

      if (scroll < 0.65) {
        // 40–65%: Image 2 settled, distortion returns to idle
        transProgress = 0.0;
        transitionIntensity = 0.0;
      } else if (scroll > 0.75) {
        // 75–100%: Image 3 fully settles, becoming atmospheric for Section 2 threshold
        transProgress = 1.0;
        transitionIntensity = 0.0;
      } else {
        // 65–75%: Transition 2 — Horizontal slice glitch, slight zoom, image 3 replaces image 2
        const t = (scroll - 0.65) / 0.10;
        transProgress = t * t * (3.0 - 2.0 * t);
        transitionIntensity = Math.sin(t * Math.PI);
      }
    }

    // ─────────────────────────────────────────────────────────────
    // DYNAMIC UNIFORMS: IDLE vs. TRANSITION vs. GLITCH BEATS
    // ─────────────────────────────────────────────────────────────
    const isMobile = isMobileRef.current;
    const mobileScale = isMobile ? 0.45 : 1.0;

    // Idle organic distortion: 0.012 base + scroll increase + transition pulse
    const idleDistortion = 0.012 + (scroll < 0.30 ? scroll * 0.025 : 0.0);
    const targetDistortion =
      (idleDistortion +
        transitionIntensity * 0.075 +
        Math.min(scrollVel * 0.012, 0.03)) *
      mobileScale;

    // Glitch effect: strictly zero during idle, active only during transitions or heavy scroll flick
    const glitchVelocityBoost = Math.max(0, (scrollVel - 0.9) * 0.22);
    const targetGlitch =
      (transitionIntensity * (scroll >= 0.60 ? 0.65 : 0.45) +
        glitchVelocityBoost) *
      mobileScale;

    // RGB Shift (chromatic separation)
    const targetRGBShift =
      (transitionIntensity * (scroll >= 0.60 ? 0.016 : 0.012) +
        Math.min(scrollVel * 0.004, 0.01)) *
      mobileScale;

    // Exponential smoothing for weighted inertia
    currentDistortion.current +=
      (targetDistortion - currentDistortion.current) * 0.15;
    currentGlitch.current += (targetGlitch - currentGlitch.current) * 0.25;
    currentRGBShift.current += (targetRGBShift - currentRGBShift.current) * 0.25;

    // Update shader uniforms
    mat.uniforms.uTexture1.value = activeTex1;
    mat.uniforms.uTexture2.value = activeTex2;
    mat.uniforms.uTransition.value = transProgress;
    mat.uniforms.uDistortion.value = currentDistortion.current;
    mat.uniforms.uGlitch.value = currentGlitch.current;
    mat.uniforms.uRGBShift.value = currentRGBShift.current;
    mat.uniforms.uSmear.value = 0;
    mat.uniforms.uProgress.value = scroll;
    mat.uniforms.uMouse.value.copy(mouseCurrent.current);
    mat.uniforms.uTime.value += delta;
  });

  return (
    <mesh position={[0, 0, 0]}>
      {/* Fullscreen plane matching camera viewport */}
      <planeGeometry args={[viewport.width, viewport.height, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={heroImageVert}
        fragmentShader={heroImageFrag}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
