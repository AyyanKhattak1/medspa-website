"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useTreatmentDiscovery } from "@/motion/useTreatmentDiscovery";

export interface TreatmentWorld {
  id: "face" | "skin" | "body";
  index: string;
  name: string;
  descriptor: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
}

export const TREATMENT_WORLDS: TreatmentWorld[] = [
  {
    id: "face",
    index: "01",
    name: "FACE",
    descriptor: "Balance, proportion and expression.",
    href: "#essentials",
    imageSrc: "/images/treatments/face.webp",
    imageAlt: "Portrait focused on facial balance, proportion and expression",
  },
  {
    id: "skin",
    index: "02",
    name: "SKIN",
    descriptor: "Texture, tone and skin health.",
    href: "#essentials",
    imageSrc: "/images/treatments/skin.webp",
    imageAlt: "Translucent skincare texture representing tone and skin health",
  },
  {
    id: "body",
    index: "03",
    name: "BODY",
    descriptor: "Shape, firmness and body confidence.",
    href: "#essentials",
    imageSrc: "/images/treatments/body.jpg",
    imageAlt: "Editorial portrait focused on body shape and confidence",
  },
];

export default function TreatmentDiscovery() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<HTMLDivElement>(null);
  const backgroundRefs = useRef<(HTMLDivElement | null)[]>([]);
  const backgroundImageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);
  const metadataRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descriptorRef = useRef<HTMLParagraphElement>(null);
  const actionLabelRef = useRef<HTMLSpanElement>(null);

  useTreatmentDiscovery({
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
    treatments: TREATMENT_WORLDS,
  });

  return (
    <section
      ref={sectionRef}
      id="treatments"
      aria-label="Treatment Discovery"
      className="td-discovery"
      data-treatment-state="face"
    >
      <div ref={trackRef} className="td-scroll-track">
        <div ref={stickyRef} className="td-sticky-viewport">
          <div ref={atmosphereRef} className="td-atmosphere" aria-hidden="true">
            {TREATMENT_WORLDS.map((treatment, index) => (
              <div
                key={`background-${treatment.id}`}
                ref={(element) => {
                  backgroundRefs.current[index] = element;
                }}
                className={`td-background td-background--${treatment.id}`}
              >
                <div
                  ref={(element) => {
                    backgroundImageRefs.current[index] = element;
                  }}
                  className="td-background-image"
                >
                  <Image
                    src={treatment.imageSrc}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 100vw, 1px"
                    className="td-background-media"
                  />
                </div>
              </div>
            ))}
            <div className="td-atmosphere-wash" />
          </div>

          <div ref={stageRef} className="td-desktop-stage">
            <div className="td-sheet-stack" aria-hidden="true">
              {TREATMENT_WORLDS.map((treatment, index) => (
                <div
                  key={`sheet-${treatment.id}`}
                  ref={(element) => {
                    sheetRefs.current[index] = element;
                  }}
                  className={`td-sheet td-sheet--${treatment.id}`}
                >
                  <div
                    ref={(element) => {
                      parallaxRefs.current[index] = element;
                    }}
                    className="td-sheet-parallax"
                  >
                    <div className="td-sheet-frame">
                      <Image
                        src={treatment.imageSrc}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 62vw, 100vw"
                        className="td-sheet-image"
                      />
                      <span className="td-sheet-light" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div ref={copyRef} className="td-copy" aria-atomic="true">
              <span ref={metadataRef} className="td-copy-metadata">
                01 / FACE
              </span>
              <h2 ref={titleRef} className="td-copy-title">
                FACE
              </h2>
              <p ref={descriptorRef} className="td-copy-descriptor">
                Balance, proportion and expression.
              </p>
              <Link href="#essentials" className="td-copy-action">
                <span ref={actionLabelRef}>CONSULTATION GUIDE</span>
                <span className="td-copy-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="td-mobile-sequence">
        <h2 className="sr-only">Treatment Discovery</h2>
        {TREATMENT_WORLDS.map((treatment) => (
          <article key={treatment.id} className="td-mobile-world">
            <span className="td-mobile-metadata">
              {treatment.index} / {treatment.name}
            </span>
            <div className={`td-mobile-frame td-mobile-frame--${treatment.id}`}>
              <div className="td-mobile-image-wrap">
                <Image
                  src={treatment.imageSrc}
                  alt={treatment.imageAlt}
                  fill
                  sizes="(max-width: 1023px) 100vw, 1px"
                  className="td-mobile-image"
                />
              </div>
            </div>
            <div className="td-mobile-copy">
              <h3>{treatment.name}</h3>
              <p>{treatment.descriptor}</p>
              <Link href={treatment.href} className="td-mobile-action">
                <span>CONSULTATION GUIDE</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
