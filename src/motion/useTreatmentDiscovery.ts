"use client";

import type { MutableRefObject, RefObject } from "react";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TreatmentWorld } from "@/sections/TreatmentDiscovery";

gsap.registerPlugin(ScrollTrigger);

interface TreatmentDiscoveryRefs {
  sectionRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  stickyRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  atmosphereRef: RefObject<HTMLDivElement | null>;
  backgroundRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  backgroundImageRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  sheetRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  parallaxRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  copyRef: RefObject<HTMLDivElement | null>;
  metadataRef: RefObject<HTMLSpanElement | null>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  descriptorRef: RefObject<HTMLParagraphElement | null>;
  actionLabelRef: RefObject<HTMLSpanElement | null>;
  treatments: TreatmentWorld[];
}

interface SheetPose {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
}

const FACE_POSES: SheetPose[] = [
  { x: 80, y: 0, z: 0, scale: 1, rotateY: -1.2, rotateZ: -0.8, opacity: 1 },
  { x: 160, y: 12, z: -190, scale: 0.88, rotateY: 5, rotateZ: 2.4, opacity: 0.45 },
  { x: -80, y: 48, z: -340, scale: 0.78, rotateY: -6, rotateZ: -3.2, opacity: 0.2 },
];

const SKIN_POSES: SheetPose[] = [
  { x: -155, y: -22, z: -270, scale: 0.84, rotateY: -5, rotateZ: -4, opacity: 0.3 },
  { x: 98, y: 0, z: 0, scale: 1, rotateY: 0, rotateZ: 0.7, opacity: 1 },
  { x: -58, y: 45, z: -275, scale: 0.82, rotateY: -4.5, rotateZ: -2, opacity: 0.25 },
];

const BODY_POSES: SheetPose[] = [
  { x: -210, y: -48, z: -430, scale: 0.72, rotateY: -7, rotateZ: -5, opacity: 0.1 },
  { x: 190, y: -58, z: -275, scale: 0.84, rotateY: 5, rotateZ: 4, opacity: 0.3 },
  { x: 62, y: 4, z: 0, scale: 1, rotateY: 0, rotateZ: -0.7, opacity: 1 },
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
const mix = (from: number, to: number, progress: number) =>
  from + (to - from) * progress;

function mixPose(from: SheetPose, to: SheetPose, progress: number): SheetPose {
  return {
    x: mix(from.x, to.x, progress),
    y: mix(from.y, to.y, progress),
    z: mix(from.z, to.z, progress),
    scale: mix(from.scale, to.scale, progress),
    rotateY: mix(from.rotateY, to.rotateY, progress),
    rotateZ: mix(from.rotateZ, to.rotateZ, progress),
    opacity: mix(from.opacity, to.opacity, progress),
  };
}

function getPoses(progress: number) {
  if (progress <= 0.22) return FACE_POSES;
  if (progress < 0.42) {
    const t = smooth((progress - 0.22) / 0.2);
    return FACE_POSES.map((pose, index) => mixPose(pose, SKIN_POSES[index], t));
  }
  if (progress <= 0.64) return SKIN_POSES;
  if (progress < 0.82) {
    const t = smooth((progress - 0.64) / 0.18);
    return SKIN_POSES.map((pose, index) => mixPose(pose, BODY_POSES[index], t));
  }
  return BODY_POSES;
}

export function useTreatmentDiscovery({
  sectionRef,
  trackRef,
  stickyRef,
  stageRef,
  atmosphereRef,
  backgroundRefs,
  backgroundImageRefs,
  sheetRefs,
  parallaxRefs,
  copyRef,
  metadataRef,
  titleRef,
  descriptorRef,
  actionLabelRef,
  treatments,
}: TreatmentDiscoveryRefs) {
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const atmosphere = atmosphereRef.current;
    const copy = copyRef.current;
    if (!section || !track || !sticky || !stage || !atmosphere || !copy) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const activeIndexRef = { current: 0 };
    const progressRef = { current: 0 };
    let copyTimeline: gsap.core.Timeline | null = null;
    const copyChildren = Array.from(copy.children) as HTMLElement[];

    const assignCopy = (index: number) => {
      const treatment = treatments[index];
      if (!treatment) return;
      if (metadataRef.current) {
        metadataRef.current.textContent = `${treatment.index} / ${treatment.name}`;
      }
      if (titleRef.current) titleRef.current.textContent = treatment.name;
      if (descriptorRef.current) descriptorRef.current.textContent = treatment.descriptor;
      if (actionLabelRef.current) {
        actionLabelRef.current.textContent = "CONSULTATION GUIDE";
      }
      section.dataset.treatmentState = treatment.id;
    };

    const transitionCopy = (index: number) => {
      if (index === activeIndexRef.current) return;
      activeIndexRef.current = index;
      copyTimeline?.kill();
      copyTimeline = gsap.timeline();
      copyTimeline
        .to(copyChildren, {
          yPercent: -110,
          opacity: 0,
          clipPath: "inset(0 0 100% 0)",
          duration: 0.16,
          stagger: 0.025,
          ease: "power2.in",
        })
        .add(() => assignCopy(index))
        .set(copyChildren, {
          yPercent: 110,
          opacity: 0,
          clipPath: "inset(100% 0 0 0)",
        })
        .to(copyChildren, {
          yPercent: 0,
          opacity: 1,
          clipPath: "inset(0% 0 0 0)",
          duration: 0.34,
          stagger: 0.045,
          ease: "power3.out",
        });
    };

    const renderBackgrounds = (progress: number) => {
      let opacities = [1, 0, 0];
      let scales = [1.04, 1.1, 1.1];

      if (progress > 0.22 && progress < 0.42) {
        const t = smooth((progress - 0.22) / 0.2);
        opacities = [1 - t, t, 0];
        scales = [mix(1.04, 1.08, t), mix(1.1, 1.04, t), 1.1];
      } else if (progress >= 0.42 && progress <= 0.64) {
        opacities = [0, 1, 0];
        scales = [1.08, 1.04, 1.1];
      } else if (progress > 0.64 && progress < 0.82) {
        const t = smooth((progress - 0.64) / 0.18);
        opacities = [0, 1 - t, t];
        scales = [1.08, mix(1.04, 1.08, t), mix(1.1, 1.04, t)];
      } else if (progress >= 0.82) {
        opacities = [0, 0, 1];
        scales = [1.08, 1.08, 1.04];
      }

      backgroundRefs.current.forEach((background, index) => {
        if (background) gsap.set(background, { opacity: opacities[index] });
        const image = backgroundImageRefs.current[index];
        if (image) gsap.set(image, { scale: scales[index] });
      });
    };

    const renderProgress = (progress: number) => {
      const clamped = clamp01(progress);
      progressRef.current = clamped;
      const poses = getPoses(clamped);
      const activeIndex = clamped < 0.32 ? 0 : clamped < 0.73 ? 1 : 2;
      const depthOrder = activeIndex === 0 ? [3, 2, 1] : activeIndex === 1 ? [1, 3, 2] : [1, 2, 3];

      sheetRefs.current.forEach((sheet, index) => {
        const pose = poses[index];
        if (!sheet || !pose) return;
        gsap.set(sheet, {
          xPercent: -50,
          yPercent: -50,
          x: pose.x,
          y: pose.y,
          z: pose.z,
          scale: pose.scale,
          rotateY: pose.rotateY,
          rotateZ: pose.rotateZ,
          opacity: pose.opacity,
          zIndex: depthOrder[index],
          force3D: true,
        });
      });

      renderBackgrounds(clamped);
      transitionCopy(activeIndex);
    };

    const media = gsap.matchMedia();

    media.add("(min-width: 1024px)", () => {
      const context = gsap.context(() => {
        assignCopy(0);
        renderProgress(0);
        gsap.set(stage, { opacity: 0, scale: 0.985 });
        gsap.set(atmosphere, { opacity: 0 });
        gsap.set(copyChildren, {
          y: 20,
          opacity: 0,
          clipPath: "inset(100% 0 0 0)",
        });

        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return;
            const entryTimeline = gsap.timeline();
            entryTimeline
              .to(atmosphere, { opacity: 1, duration: 0.7, ease: "power2.out" })
              .to(stage, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0.08)
              .to(
                copyChildren,
                {
                  y: 0,
                  opacity: 1,
                  clipPath: "inset(0% 0 0 0)",
                  duration: 0.42,
                  stagger: 0.065,
                  ease: "power3.out",
                },
                0.24
              );
            observer.disconnect();
          },
          { threshold: 0.12 }
        );
        observer.observe(section);

        const scrollTrigger = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => renderProgress(self.progress),
        });

        const finePointer = window.matchMedia("(pointer: fine)").matches;
        let removePointerListeners = () => undefined;

        if (finePointer) {
          const setters = parallaxRefs.current.map((element) => ({
            x: element ? gsap.quickTo(element, "x", { duration: 0.7, ease: "power3.out" }) : null,
            y: element ? gsap.quickTo(element, "y", { duration: 0.7, ease: "power3.out" }) : null,
            rotateX: element ? gsap.quickTo(element, "rotateX", { duration: 0.8, ease: "power3.out" }) : null,
            rotateY: element ? gsap.quickTo(element, "rotateY", { duration: 0.8, ease: "power3.out" }) : null,
          }));
          const backgroundX = gsap.quickTo(atmosphere, "x", { duration: 1.1, ease: "power3.out" });
          const backgroundY = gsap.quickTo(atmosphere, "y", { duration: 1.1, ease: "power3.out" });

          const resetPointer = () => {
            setters.forEach((setter) => {
              setter.x?.(0);
              setter.y?.(0);
              setter.rotateX?.(0);
              setter.rotateY?.(0);
            });
            backgroundX(0);
            backgroundY(0);
          };

          const onPointerMove = (event: PointerEvent) => {
            const rect = sticky.getBoundingClientRect();
            const x = clamp01((event.clientX - rect.left) / rect.width) * 2 - 1;
            const y = clamp01((event.clientY - rect.top) / rect.height) * 2 - 1;
            const calm = progressRef.current > 0.94 ? 0.35 : 1;

            setters.forEach((setter, index) => {
              const ratio = index === activeIndexRef.current ? 1 : 0.38;
              setter.x?.(x * 5 * ratio * calm);
              setter.y?.(y * 3 * ratio * calm);
              setter.rotateX?.(y * -0.8 * ratio * calm);
              setter.rotateY?.(x * 1.2 * ratio * calm);
            });
            backgroundX(x * -2.5 * calm);
            backgroundY(y * -2 * calm);
          };

          sticky.addEventListener("pointermove", onPointerMove, { passive: true });
          sticky.addEventListener("pointerleave", resetPointer, { passive: true });
          removePointerListeners = () => {
            sticky.removeEventListener("pointermove", onPointerMove);
            sticky.removeEventListener("pointerleave", resetPointer);
          };
        }

        return () => {
          observer.disconnect();
          scrollTrigger.kill();
          removePointerListeners();
          copyTimeline?.kill();
        };
      }, section);

      return () => context.revert();
    });

    media.add("(max-width: 1023px)", () => {
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".td-mobile-world").forEach((world) => {
          const frame = world.querySelector<HTMLElement>(".td-mobile-image-wrap");
          const copyItems = world.querySelectorAll<HTMLElement>(
            ".td-mobile-metadata, .td-mobile-copy > *"
          );

          if (frame) {
            gsap.fromTo(
              frame,
              { scale: 1.03, clipPath: "inset(0 0 12% 0)" },
              {
                scale: 1,
                clipPath: "inset(0 0 0% 0)",
                duration: 0.85,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: world,
                  start: "top 82%",
                  toggleActions: "play none none reverse",
                },
              }
            );
          }

          gsap.fromTo(
            copyItems,
            { y: 14, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.055,
              ease: "power2.out",
              scrollTrigger: {
                trigger: world,
                start: "top 78%",
                toggleActions: "play none none reverse",
              },
            }
          );
        });
      }, section);

      return () => context.revert();
    });

    return () => media.revert();
  }, [
    actionLabelRef,
    atmosphereRef,
    backgroundImageRefs,
    backgroundRefs,
    copyRef,
    descriptorRef,
    metadataRef,
    parallaxRefs,
    sectionRef,
    sheetRefs,
    stageRef,
    stickyRef,
    titleRef,
    trackRef,
    treatments,
  ]);
}
