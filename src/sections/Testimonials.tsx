"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface TestimonialItem {
  id: string;
  quote: string;
  patient: string;
  treatment: string;
}

const FEATURED: TestimonialItem = {
  id: "featured-a",
  quote: "I finally felt listened to before anything was recommended.",
  patient: "Sample Patient A.",
  treatment: "Facial Architecture Consultation",
};

const SUPPORTING: TestimonialItem[] = [
  {
    id: "supporting-m",
    quote: "Every step felt considered, clear, and completely unhurried.",
    patient: "Sample Patient M.",
    treatment: "Cellular Skin Rejuvenation",
  },
  {
    id: "supporting-j",
    quote: "The experience was precise without ever feeling clinical.",
    patient: "Sample Patient J.",
    treatment: "Structural Facial Balancing",
  },
  {
    id: "supporting-s",
    quote: "There was a rare sense of calm from the very first conversation.",
    patient: "Sample Patient S.",
    treatment: "Longitudinal Treatment Strategy",
  },
];

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: section,
            start: "top 76%",
            once: true,
          },
        });

        timeline
          .from("[data-testimonial-label]", {
            autoAlpha: 0,
            y: 10,
            duration: 0.48,
          })
          .from(
            "[data-testimonial-heading]",
            { autoAlpha: 0, y: 18, duration: 0.66 },
            "-=0.22",
          )
          .from(
            "[data-testimonial-quote-line] > span",
            {
              yPercent: 105,
              duration: 0.84,
              stagger: 0.08,
            },
            "-=0.26",
          )
          .from(
            "[data-testimonial-attribution]",
            { autoAlpha: 0, y: 10, duration: 0.5 },
            "-=0.34",
          )
          .from(
            "[data-testimonial-supporting]",
            {
              opacity: 0.35,
              y: 18,
              duration: 0.66,
              stagger: 0.1,
            },
            "-=0.18",
          );
      }, section);

      return () => context.revert();
    });

    return () => motion.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="testimonials-section"
    >
      <div className="testimonials-shell">
        <header className="testimonials-intro">
          <p data-testimonial-label className="testimonials-label">
            Patient Perspectives
          </p>
          <h2
            data-testimonial-heading
            id="testimonials-title"
            className="testimonials-heading font-display-grotesk"
          >
            Trust Is Earned.
          </h2>
          <p className="testimonials-deck">
            Sample copy for layout only. Replace with verified patient feedback before launch.
          </p>
        </header>

        <figure className="testimonials-featured">
          <blockquote className="testimonials-featured-quote">
            <span data-testimonial-quote-line className="testimonial-quote-line">
              <span>I finally felt listened to</span>
            </span>
            <span data-testimonial-quote-line className="testimonial-quote-line">
              <span>before anything was recommended.</span>
            </span>
          </blockquote>
          <figcaption
            data-testimonial-attribution
            className="testimonials-featured-attribution"
          >
            <span>{FEATURED.patient}</span>
            <span>{FEATURED.treatment}</span>
          </figcaption>
        </figure>

        <div
          className="testimonials-supporting"
          aria-label="Additional patient perspectives"
        >
          {SUPPORTING.map((item) => (
            <figure
              key={item.id}
              data-testimonial-supporting
              className="testimonials-supporting-item"
            >
              <blockquote>“{item.quote}”</blockquote>
              <figcaption>
                <span>{item.patient}</span>
                <span>{item.treatment}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
