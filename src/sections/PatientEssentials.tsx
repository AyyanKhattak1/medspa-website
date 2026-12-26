"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface EssentialTopic {
  id: string;
  index: string;
  question: string;
  answer: string;
}

const TOPICS: EssentialTopic[] = [
  {
    id: "consultation-overview",
    index: "01",
    question: "What happens during a consultation?",
    answer:
      "A consultation is a conversation about what you have noticed, what matters to you, and whether any approach is appropriate to explore. It is also time to ask questions before making a decision.",
  },
  {
    id: "treatment-planning",
    index: "02",
    question: "How is a treatment plan decided?",
    answer:
      "Any plan is considered individually after consultation. Recommendations, alternatives, and the choice to wait should be discussed clearly before you decide how to proceed.",
  },
  {
    id: "after-treatment",
    index: "03",
    question: "What should I expect after treatment?",
    answer:
      "The experience after treatment varies by approach and by person. Relevant aftercare and what to monitor should be explained before anything proceeds.",
  },
  {
    id: "results-timeline",
    index: "04",
    question: "When will I see results?",
    answer:
      "Timing differs between treatments and individuals. Your clinician should explain what can reasonably be expected and when progress may be reviewed.",
  },
  {
    id: "appointment-preparation",
    index: "05",
    question: "How should I prepare?",
    answer:
      "Preparation depends on the appointment and any treatment being considered. The clinic should provide specific guidance once your consultation is confirmed.",
  },
];

export default function PatientEssentials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(TOPICS[0].id);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      timeline
        .from("[data-essentials-label]", {
          y: 10,
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
        })
        .from(
          "[data-essentials-heading-line]",
          {
            yPercent: 105,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          },
          "-=0.2",
        )
        .from(
          "[data-essentials-support]",
          {
            y: 10,
            opacity: 0,
            duration: 0.5,
            ease: "power2.out",
          },
          "-=0.34",
        )
        .from(
          "[data-essentials-row]",
          {
            y: 12,
            opacity: 0,
            duration: 0.45,
            stagger: 0.065,
            ease: "power2.out",
          },
          "-=0.28",
        );
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="essentials"
      aria-labelledby="essentials-title"
      className="relative w-full border-t border-[#141312]/10 bg-[#EDE8DF] px-6 py-[7.5rem] text-[#141312] sm:px-10 lg:px-16 lg:py-[9rem]"
    >
      <div className="mx-auto grid w-full max-w-[92rem] grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-12 xl:gap-20">
        <header className="lg:col-span-5">
          <p
            data-essentials-label
            className="font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-[#777169]"
          >
            Patient Essentials
          </p>

          <h2
            id="essentials-title"
            className="mt-5 font-display-grotesk text-[clamp(2.8rem,4vw,4.8rem)] font-bold uppercase leading-[0.94] tracking-[-0.045em]"
          >
            <span className="block overflow-hidden pb-[0.05em]">
              <span data-essentials-heading-line className="block">
                Know What
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-essentials-heading-line className="block">
                To Expect.
              </span>
            </span>
          </h2>

          <p
            data-essentials-support
            className="mt-7 max-w-[25rem] text-[16px] leading-[1.65] text-[#5F5A53] sm:text-[17px]"
          >
            A few things to know before beginning your consultation journey.
          </p>
        </header>

        <div
          className="border-t border-[#141312]/25 lg:col-span-7"
          aria-label="Patient consultation guidance"
        >
          {TOPICS.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `essentials-button-${item.id}`;
            const panelId = `essentials-panel-${item.id}`;

            return (
              <div
                key={item.id}
                data-essentials-row
                className="group/row border-b border-[#141312]/20 transition-colors duration-300 hover:border-[#141312]/45 focus-within:border-[#141312]/45 motion-reduce:duration-0 motion-reduce:transition-none"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenId((current) => (current === item.id ? null : item.id))
                    }
                    className="group/button flex min-h-20 w-full items-center gap-4 py-7 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#141312] focus-visible:ring-offset-4 focus-visible:ring-offset-[#EDE8DF] sm:gap-7 lg:py-8"
                  >
                    <span className="w-7 shrink-0 self-start pt-[0.45rem] font-mono text-[12px] font-semibold tracking-[0.16em] text-[#777169] transition-colors duration-300 group-hover/button:text-[#141312] motion-reduce:duration-0 motion-reduce:transition-none">
                      {item.index}
                    </span>
                    <span className="min-w-0 flex-1 font-display-grotesk text-[clamp(1.2rem,1.7vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.025em] transition-transform duration-300 group-hover/button:translate-x-1 group-focus-visible/button:translate-x-1 motion-reduce:transform-none motion-reduce:duration-0 motion-reduce:transition-none">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="ml-2 shrink-0 font-display-grotesk text-[25px] font-normal leading-none text-[#777169] transition-colors duration-300 group-hover/button:text-[#141312] motion-reduce:duration-0 motion-reduce:transition-none"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 motion-reduce:transition-none ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "pointer-events-none grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`max-w-[62ch] pb-8 pl-11 pr-10 text-[16px] leading-[1.7] text-[#5F5A53] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pl-[4.25rem] sm:pr-14 sm:text-[17px] lg:pb-9 motion-reduce:transform-none motion-reduce:duration-0 motion-reduce:transition-none ${
                        isOpen ? "translate-y-0" : "-translate-y-1"
                      }`}
                    >
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
