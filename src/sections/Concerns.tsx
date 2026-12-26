"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ConcernItem {
  id: string;
  index: string;
  title: string;
  descriptor: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition: string;
}

const CONCERNS: ConcernItem[] = [
  {
    id: "fine-lines-wrinkles",
    index: "01",
    title: "Fine Lines & Wrinkles",
    descriptor: "Expression lines and visible changes around the eyes, brow, and mouth.",
    imageSrc: "/images/treatments/face.webp",
    imageAlt: "Editorial portrait in soft warm light",
    objectPosition: "66% center",
  },
  {
    id: "skin-texture",
    index: "02",
    title: "Skin Texture",
    descriptor: "Uneven surface texture, enlarged pores, or a change in smoothness.",
    imageSrc: "/images/treatments/skin.webp",
    imageAlt: "Translucent material detail in warm neutral tones",
    objectPosition: "center",
  },
  {
    id: "pigmentation",
    index: "03",
    title: "Pigmentation",
    descriptor: "Visible discoloration, sun spots, or areas of uneven tone.",
    imageSrc: "/images/results/secondary-skin.jpg",
    imageAlt: "Close editorial portrait showing natural skin detail",
    objectPosition: "46% center",
  },
  {
    id: "acne-scarring",
    index: "04",
    title: "Acne & Scarring",
    descriptor: "Residual marks, uneven texture, or changes left after breakouts.",
    imageSrc: "/images/results/secondary-skin.jpg",
    imageAlt: "Natural skin texture photographed in soft studio light",
    objectPosition: "68% 48%",
  },
  {
    id: "volume-facial-balance",
    index: "05",
    title: "Volume & Facial Balance",
    descriptor: "Changes in proportion, contour, or balance across the face.",
    imageSrc: "/images/results/primary-after.jpg",
    imageAlt: "Three-quarter portrait showing facial contour and proportion",
    objectPosition: "center 42%",
  },
  {
    id: "skin-laxity",
    index: "06",
    title: "Skin Laxity",
    descriptor: "Loss of firmness or definition along the jawline and neck.",
    imageSrc: "/images/results/secondary-jawline.jpg",
    imageAlt: "Profile portrait showing the jawline and neck",
    objectPosition: "62% center",
  },
];

export default function Concerns() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollActiveId, setScrollActiveId] = useState(CONCERNS[0].id);
  const [interactionId, setInteractionId] = useState<string | null>(null);

  const activeId = interactionId ?? scrollActiveId;
  const activeConcern =
    CONCERNS.find((concern) => concern.id === activeId) ?? CONCERNS[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-concern-row]");

      rows.forEach((row, index) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 54%",
          end: "bottom 44%",
          onEnter: () => setScrollActiveId(CONCERNS[index].id),
          onEnterBack: () => setScrollActiveId(CONCERNS[index].id),
        });
      });

      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: section,
            start: "top 76%",
            once: true,
          },
        });

        timeline
          .from("[data-concerns-label]", {
            opacity: 0,
            y: 10,
            duration: 0.45,
          })
          .from(
            "[data-concerns-title-line] > span",
            {
              yPercent: 105,
              duration: 0.72,
              stagger: 0.07,
            },
            "-=0.18",
          )
          .from(
            "[data-concerns-support]",
            { opacity: 0, y: 10, duration: 0.5 },
            "-=0.28",
          )
          .from(
            rows,
            {
              opacity: 0.3,
              y: 14,
              duration: 0.52,
              stagger: 0.06,
            },
            "-=0.28",
          )
          .from(
            "[data-concerns-visual]",
            {
              clipPath: "inset(7% 0 0 0)",
              opacity: 0,
              y: 12,
              duration: 0.78,
            },
            "-=0.54",
          );
      });

      return () => motion.revert();
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="concerns"
      aria-labelledby="concerns-title"
      className="concerns-section"
    >
      <div className="concerns-shell">
        <header className="concerns-intro">
          <p data-concerns-label className="concerns-label">
            Concerns
          </p>
          <h2
            id="concerns-title"
            className="concerns-heading font-display-grotesk"
          >
            <span data-concerns-title-line className="concerns-title-line">
              <span>What Would You</span>
            </span>
            <span data-concerns-title-line className="concerns-title-line">
              <span>Like To Change?</span>
            </span>
          </h2>
          <p data-concerns-support className="concerns-support">
            Explore common concerns and the details you may be noticing.
          </p>
        </header>

        <div className="concerns-layout">
          <div
            className="concerns-list"
            role="list"
            aria-label="Concerns to explore"
          >
            {CONCERNS.map((item) => {
              const isActive = item.id === activeId;

              return (
                <div
                  key={item.id}
                  data-concern-row
                  className="concerns-row"
                  role="listitem"
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-controls="concerns-shared-visual"
                    className={`concerns-row-button${isActive ? " is-active" : ""}`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") {
                        setInteractionId(item.id);
                      }
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === "mouse") {
                        setInteractionId(null);
                      }
                    }}
                    onFocus={() => setInteractionId(item.id)}
                    onBlur={() => setInteractionId(null)}
                    onClick={() => setScrollActiveId(item.id)}
                  >
                    <span className="concerns-row-number">{item.index}</span>
                    <span className="concerns-row-copy">
                      <span className="concerns-row-title font-display-grotesk">
                        {item.title}
                      </span>
                      <span className="concerns-row-description">
                        {item.descriptor}
                      </span>
                    </span>
                    <span className="concerns-row-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <figure
            id="concerns-shared-visual"
            data-concerns-visual
            className="concerns-visual"
            aria-live="polite"
          >
            <div className="concerns-image-stage">
              {CONCERNS.map((item) => {
                const isActive = item.id === activeId;

                return (
                  <div
                    key={item.id}
                    aria-hidden={!isActive}
                    className={`concerns-image-layer${isActive ? " is-active" : ""}`}
                  >
                    <Image
                      src={item.imageSrc}
                      alt={isActive ? item.imageAlt : ""}
                      fill
                      sizes="(min-width: 1024px) 52vw, 100vw"
                      style={{ objectPosition: item.objectPosition }}
                    />
                  </div>
                );
              })}
            </div>
            <figcaption className="concerns-visual-caption">
              <span>{activeConcern.index}</span>
              <span>{activeConcern.title}</span>
              <span>{activeConcern.descriptor}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
