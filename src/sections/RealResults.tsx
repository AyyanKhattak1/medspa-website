"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";

gsap.registerPlugin(ScrollTrigger);

interface ResultCase {
  id: string;
  index: string;
  category: string;
  title: string;
  context: string;
  imageSrc?: string;
  imageAlt?: string;
}

const PRIMARY_CASE = {
  id: "case-01-midface",
  index: "01",
  category: "Face",
  title: "Illustrative Facial Assessment",
  context: "Case imagery and outcome details are awaiting clinic approval.",
  treatment: "Details pending",
  followUp: "Timeline pending",
};

const SUPPORTING_CASES: ResultCase[] = [
  {
    id: "case-02-resurfacing",
    index: "02",
    category: "Skin",
    title: "Illustrative Skin Assessment",
    context: "Clinical details are awaiting clinic approval.",
    imageSrc: "/images/results/secondary-skin.jpg",
    imageAlt: "Illustrative skin case study layout",
  },
  {
    id: "case-03-jawline",
    index: "03",
    category: "Face",
    title: "Illustrative Profile Assessment",
    context: "Clinical details are awaiting clinic approval.",
    imageSrc: "/images/results/secondary-jawline.jpg",
    imageAlt: "Illustrative profile case study layout",
  },
];

export default function RealResults() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      timeline
        .fromTo(
          "[data-results-label]",
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "opacity,transform",
          }
        )
        .fromTo(
          "[data-results-title-line]",
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.75,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.2"
        )
        .fromTo(
          "[data-results-intro-copy]",
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "opacity,transform",
          },
          "-=0.42"
        )
        .fromTo(
          "[data-results-primary-media]",
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.95,
            ease: "power3.inOut",
            clearProps: "clipPath",
          },
          "-=0.12"
        )
        .fromTo(
          "[data-results-primary-media] img",
          { scale: 1.02 },
          {
            scale: 1,
            duration: 1,
            ease: "power2.out",
            clearProps: "transform",
          },
          "<"
        )
        .fromTo(
          "[data-results-primary-copy]",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
          "-=0.58"
        )
        .fromTo(
          "[data-results-secondary]",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
          "-=0.12"
        );
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="results"
      aria-labelledby="results-heading"
      className="relative w-full border-t border-[#141312]/8 bg-[#FBF9F5] py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto w-full max-w-[1720px] px-6 sm:px-10 lg:px-14 xl:px-16">
        <header className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-8">
          <p
            data-results-label
            className="m-0 text-[12px] font-semibold uppercase leading-none tracking-[0.2em] text-[#5A5650] md:col-span-3 lg:col-span-2"
          >
            Clinical Results
          </p>

          <h2
            id="results-heading"
            className="font-display-grotesk m-0 text-[clamp(2.5rem,4.15vw,4.25rem)] font-bold uppercase leading-[0.93] tracking-[-0.055em] text-[#141312] md:col-span-6 lg:col-span-6"
          >
            <span className="block overflow-hidden pb-[0.05em]">
              <span data-results-title-line className="block">
                Subtle Change.
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span data-results-title-line className="block">
                Visible Difference.
              </span>
            </span>
          </h2>

          <p
            data-results-intro-copy
            className="m-0 max-w-[27ch] text-[16px] leading-[1.6] text-[#5A5650] md:col-span-3 md:self-end lg:col-span-3 lg:col-start-10 lg:mb-1 lg:text-[17px]"
          >
            Demonstration layout only. Replace with clinic-approved cases before launch.
          </p>
        </header>

        <article
          aria-labelledby={`${PRIMARY_CASE.id}-title`}
          className="mt-20 grid grid-cols-1 gap-9 sm:mt-24 lg:mt-28 lg:grid-cols-[minmax(0,2.8fr)_minmax(17rem,1fr)] lg:gap-10 xl:gap-14"
        >
          <div
            data-results-primary-media
            className="min-w-0 overflow-hidden bg-[#EDE5DA]"
          >
            <BeforeAfterSlider
              beforeLabel="BEFORE"
              afterLabel="AFTER"
              aspectRatioClass="aspect-[4/3] sm:aspect-[16/11] lg:aspect-[16/10]"
              beforeContent={
                <div className="relative h-full w-full">
                  <Image
                    src="/images/results/primary-before.jpg"
                    alt="Illustrative before image for a facial case study layout"
                    fill
                    sizes="(max-width: 1023px) 100vw, 72vw"
                    className="object-cover object-center"
                  />
                </div>
              }
              afterContent={
                <div className="relative h-full w-full">
                  <Image
                    src="/images/results/primary-after.jpg"
                    alt="Illustrative after image for a facial case study layout"
                    fill
                    sizes="(max-width: 1023px) 100vw, 72vw"
                    className="object-cover object-center"
                  />
                </div>
              }
            />
          </div>

          <div
            data-results-primary-copy
            className="flex max-w-[31rem] flex-col lg:pt-1"
          >
            <p className="m-0 text-[13px] font-semibold uppercase leading-none tracking-[0.18em] text-[#5A5650]">
              {PRIMARY_CASE.index} / {PRIMARY_CASE.category}
            </p>

            <h3
              id={`${PRIMARY_CASE.id}-title`}
              className="font-display-grotesk mt-6 text-[clamp(1.8rem,2.5vw,3.2rem)] font-bold uppercase leading-[0.98] tracking-[-0.05em] text-[#141312]"
            >
              {PRIMARY_CASE.title}
            </h3>

            <p className="mt-7 max-w-[38ch] text-[17px] leading-[1.65] text-[#5A5650]">
              {PRIMARY_CASE.context}
            </p>

            <dl className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#8C867D]">
                  Treatment
                </dt>
                <dd className="mt-2 text-[16px] font-medium leading-[1.45] text-[#141312]">
                  {PRIMARY_CASE.treatment}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#8C867D]">
                  Follow-up
                </dt>
                <dd className="mt-2 text-[16px] font-medium leading-[1.45] text-[#141312]">
                  {PRIMARY_CASE.followUp}
                </dd>
              </div>
            </dl>
          </div>
        </article>

        <div className="mt-28 grid grid-cols-1 gap-16 lg:mt-36 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10 xl:gap-14">
          {SUPPORTING_CASES.map((resultCase, index) => (
            <article
              key={resultCase.id}
              data-results-secondary
              aria-labelledby={`${resultCase.id}-title`}
              className={index === 1 ? "lg:mt-16" : undefined}
            >
              <div
                className={`relative w-full overflow-hidden bg-[#EDE5DA] ${
                  index === 0 ? "aspect-[16/10]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={resultCase.imageSrc!}
                  alt={resultCase.imageAlt!}
                  fill
                  sizes={
                    index === 0
                      ? "(max-width: 1023px) 100vw, 60vw"
                      : "(max-width: 1023px) 100vw, 40vw"
                  }
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] motion-reduce:transition-none"
                />
              </div>

              <div className="mt-6 max-w-[43rem]">
                <p className="m-0 text-[13px] font-semibold uppercase leading-none tracking-[0.18em] text-[#5A5650]">
                  {resultCase.index} / {resultCase.category}
                </p>
                <h3
                  id={`${resultCase.id}-title`}
                  className="font-display-grotesk mt-4 text-[clamp(1.3rem,1.8vw,2.2rem)] font-bold uppercase leading-[1.02] tracking-[-0.045em] text-[#141312]"
                >
                  {resultCase.title}
                </h3>
                <p className="mt-4 max-w-[42ch] text-[16px] leading-[1.6] text-[#5A5650]">
                  {resultCase.context}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
