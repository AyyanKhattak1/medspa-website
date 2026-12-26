"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ClinicImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  tone: string;
}

function ClinicImage({ src, alt, sizes, className = "", tone }: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`sanctuary-image-surface ${tone}`}>
      {!hasError ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`sanctuary-photo ${className}`}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="sanctuary-image-fallback">
          <span className="sr-only">{alt}</span>
        </div>
      )}
    </div>
  );
}

export default function ClinicSpace() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const primaryMaskRef = useRef<HTMLDivElement>(null);
  const primaryDepthRef = useRef<HTMLDivElement>(null);
  const primaryPointerRef = useRef<HTMLDivElement>(null);
  const detailOneRef = useRef<HTMLElement>(null);
  const detailOnePointerRef = useRef<HTMLDivElement>(null);
  const detailTwoRef = useRef<HTMLElement>(null);
  const detailTwoPointerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const primaryMask = primaryMaskRef.current;
    const primaryDepth = primaryDepthRef.current;

    if (!section || !track || !sticky || !primaryMask || !primaryDepth) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: track,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });

          timeline
            .to(washRef.current, { opacity: 1, duration: 0.82 }, 0)
            .to(
              primaryMask,
              {
                clipPath: "inset(11svh 2vw 11svh 18vw round 2px)",
                duration: 0.3,
              },
              0
            )
            .to(
              primaryMask,
              {
                clipPath: "inset(6svh 2vw 6svh 8vw round 1px)",
                duration: 0.3,
              },
              0.3
            )
            .to(
              primaryMask,
              {
                clipPath: "inset(2.5svh 1vw 2.5svh 1vw round 0px)",
                duration: 0.25,
              },
              0.6
            )
            .to(
              primaryDepth,
              { xPercent: -0.25, y: -4, scale: 1.035, duration: 0.3 },
              0
            )
            .to(
              primaryDepth,
              { xPercent: 0.5, y: 10, scale: 1.012, duration: 0.3 },
              0.3
            )
            .to(
              primaryDepth,
              { xPercent: 1, y: 18, scale: 1, duration: 0.4 },
              0.6
            )
            .to(
              introRef.current,
              { opacity: 0, y: -24, duration: 0.24, ease: "power2.in" },
              0.12
            );

          if (detailOneRef.current) {
            timeline
              .fromTo(
                detailOneRef.current,
                { clipPath: "inset(100% 0 0 0)", opacity: 0, y: 54 },
                {
                  clipPath: "inset(0% 0 0 0)",
                  opacity: 1,
                  y: 0,
                  duration: 0.22,
                  ease: "power3.out",
                },
                0.46
              )
              .to(
                detailOneRef.current,
                { opacity: 0, y: -16, duration: 0.14, ease: "power2.in" },
                0.86
              );
          }

          if (detailTwoRef.current) {
            timeline
              .fromTo(
                detailTwoRef.current,
                { clipPath: "inset(100% 0 0 0)", opacity: 0, y: 64 },
                {
                  clipPath: "inset(0% 0 0 0)",
                  opacity: 1,
                  y: 0,
                  duration: 0.22,
                  ease: "power3.out",
                },
                0.58
              )
              .to(
                detailTwoRef.current,
                { opacity: 0, y: -30, duration: 0.14, ease: "power2.in" },
                0.86
              );
          }

          const primaryX = gsap.quickTo(primaryPointerRef.current, "x", {
            duration: 0.8,
            ease: "power3.out",
          });
          const primaryY = gsap.quickTo(primaryPointerRef.current, "y", {
            duration: 0.8,
            ease: "power3.out",
          });
          const detailOneX = gsap.quickTo(detailOnePointerRef.current, "x", {
            duration: 0.9,
            ease: "power3.out",
          });
          const detailOneY = gsap.quickTo(detailOnePointerRef.current, "y", {
            duration: 0.9,
            ease: "power3.out",
          });
          const detailTwoX = gsap.quickTo(detailTwoPointerRef.current, "x", {
            duration: 0.75,
            ease: "power3.out",
          });
          const detailTwoY = gsap.quickTo(detailTwoPointerRef.current, "y", {
            duration: 0.75,
            ease: "power3.out",
          });

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            const x = event.clientX / window.innerWidth - 0.5;
            const y = event.clientY / window.innerHeight - 0.5;

            primaryX(x * 6);
            primaryY(y * 6);
            detailOneX(x * -4);
            detailOneY(y * -4);
            detailTwoX(x * 5);
            detailTwoY(y * 5);
          };

          const resetPointer = () => {
            primaryX(0);
            primaryY(0);
            detailOneX(0);
            detailOneY(0);
            detailTwoX(0);
            detailTwoY(0);
          };

          sticky.addEventListener("pointermove", onPointerMove);
          sticky.addEventListener("pointerleave", resetPointer);

          return () => {
            sticky.removeEventListener("pointermove", onPointerMove);
            sticky.removeEventListener("pointerleave", resetPointer);
          };
        }
      );

      media.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          const reveals = gsap.utils.toArray<HTMLElement>(
            "[data-sanctuary-flow-reveal]"
          );

          reveals.forEach((element) => {
            const image = element.querySelector<HTMLElement>(".sanctuary-flow-image");
            gsap.set(element, {
              clipPath: "inset(8% 5% 8% 5%)",
              opacity: 0,
              y: 24,
            });
            if (image) gsap.set(image, { scale: 1.025 });
          });

          const observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const element = entry.target as HTMLElement;
                const image = element.querySelector<HTMLElement>(
                  ".sanctuary-flow-image"
                );
                const reveal = gsap.timeline();

                reveal.to(element, {
                  clipPath: "inset(0% 0% 0% 0%)",
                  opacity: 1,
                  y: 0,
                  duration: 0.9,
                  ease: "power3.out",
                });

                if (image) {
                  reveal.to(
                    image,
                    { scale: 1, duration: 1, ease: "power2.out" },
                    0
                  );
                }

                observer.unobserve(element);
              });
            },
            { rootMargin: "0px 0px -14% 0px", threshold: 0.01 }
          );

          reveals.forEach((element) => observer.observe(element));

          return () => observer.disconnect();
        }
      );
    }, section);

    return () => {
      media.revert();
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sanctuary"
      aria-label="The Sanctuary"
      className="sanctuary-section"
    >
      <div ref={trackRef} className="sanctuary-cinematic-track">
        <div ref={stickyRef} className="sanctuary-sticky-viewport">
          <div ref={washRef} aria-hidden="true" className="sanctuary-stone-wash" />

          <div ref={primaryMaskRef} className="sanctuary-primary-mask">
            <div ref={primaryDepthRef} className="sanctuary-primary-depth">
              <div ref={primaryPointerRef} className="sanctuary-pointer-layer">
                <ClinicImage
                  src="/images/sanctuary/primary.jpg"
                  alt="Warm neutral reception lounge with soft daylight and curved seating"
                  sizes="100vw"
                  tone="sanctuary-tone-primary"
                />
              </div>
            </div>
          </div>

          <header ref={introRef} className="sanctuary-intro">
            <p className="sanctuary-label">The Sanctuary</p>
            <h2 className="sanctuary-heading font-display-grotesk">
              Space Is Part
              <br />
              Of The Care.
            </h2>
            <p className="sanctuary-support">
              A calm environment shaped around comfort and unhurried care.
            </p>
          </header>

          <figure ref={detailOneRef} className="sanctuary-detail sanctuary-detail-one">
            <div ref={detailOnePointerRef} className="sanctuary-pointer-layer">
              <ClinicImage
                src="/images/sanctuary/detail.jpg"
                alt="Fluted stone wall with a softly lit architectural shelf"
                sizes="20vw"
                tone="sanctuary-tone-detail"
              />
            </div>
          </figure>

          <figure ref={detailTwoRef} className="sanctuary-detail sanctuary-detail-two">
            <div ref={detailTwoPointerRef} className="sanctuary-pointer-layer">
              <ClinicImage
                src="/images/sanctuary/secondary.jpg"
                alt="Serene treatment room with linen textures and filtered daylight"
                sizes="28vw"
                tone="sanctuary-tone-secondary"
              />
            </div>
          </figure>
        </div>
      </div>

      <div className="sanctuary-flow">
        <div className="sanctuary-flow-inner">
          <header className="sanctuary-flow-intro">
            <p className="sanctuary-label">The Sanctuary</p>
            <h2 className="sanctuary-flow-heading font-display-grotesk">
              Space Is Part
              <br />
              Of The Care.
            </h2>
            <p className="sanctuary-support">
              A calm environment shaped around comfort and unhurried care.
            </p>
          </header>

          <figure
            data-sanctuary-flow-reveal
            className="sanctuary-flow-frame sanctuary-flow-primary"
          >
            <div className="sanctuary-flow-image">
              <ClinicImage
                src="/images/sanctuary/primary.jpg"
                alt="Warm neutral reception lounge with soft daylight and curved seating"
                sizes="(max-width: 1023px) 100vw, 76vw"
                tone="sanctuary-tone-primary"
              />
            </div>
          </figure>

          <figure
            data-sanctuary-flow-reveal
            className="sanctuary-flow-frame sanctuary-flow-detail"
          >
            <div className="sanctuary-flow-image">
              <ClinicImage
                src="/images/sanctuary/detail.jpg"
                alt="Fluted stone wall with a softly lit architectural shelf"
                sizes="(max-width: 767px) 86vw, 64vw"
                tone="sanctuary-tone-detail"
              />
            </div>
          </figure>

          <figure
            data-sanctuary-flow-reveal
            className="sanctuary-flow-frame sanctuary-flow-secondary"
          >
            <div className="sanctuary-flow-image">
              <ClinicImage
                src="/images/sanctuary/secondary.jpg"
                alt="Serene treatment room with linen textures and filtered daylight"
                sizes="(max-width: 767px) 92vw, 70vw"
                tone="sanctuary-tone-secondary"
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
