"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FOOTER_GROUPS = [
  {
    label: "Explore",
    className: "lg:col-span-5",
    items: [
      { label: "Treatments", href: "#treatments" },
      { label: "Results", href: "#results" },
      { label: "Methodology", href: "#methodology" },
    ],
  },
  {
    label: "Practice",
    className: "lg:col-span-4",
    items: [
      { label: "Medical Direction", href: "#practitioners" },
      { label: "Sanctuary", href: "#sanctuary" },
    ],
  },
  {
    label: "Patient Guide",
    className: "lg:col-span-3",
    items: [
      { label: "Concerns", href: "#concerns" },
      { label: "Patient Essentials", href: "#essentials" },
    ],
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [currentYear] = useState(() => new Date().getFullYear().toString());

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: "top 84%",
          once: true,
        },
      });

      timeline
        .from("[data-footer-brand]", {
          yPercent: 105,
          duration: 0.9,
          ease: "power3.out",
        })
        .from(
          "[data-footer-subbrand]",
          {
            y: 10,
            opacity: 0,
            duration: 0.5,
            ease: "power2.out",
          },
          "-=0.45",
        )
        .from(
          "[data-footer-group]",
          {
            y: 14,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power2.out",
          },
          "-=0.25",
        )
        .from(
          "[data-footer-bottom]",
          {
            opacity: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.18",
        );
    });

    return () => media.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      id="site-footer"
      aria-label="Site footer"
      className="w-full overflow-hidden bg-[#141312] px-6 pb-10 pt-20 text-[#FBF9F5] sm:px-10 sm:pb-12 sm:pt-24 lg:px-16 lg:pb-14 lg:pt-28"
    >
      <div className="mx-auto w-full max-w-[92rem]">
        <div>
          <Link
            href="#top"
            aria-label="ELAN Medical Aesthetics, return to top"
            className="block outline-none focus-visible:ring-2 focus-visible:ring-[#FBF9F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#141312]"
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span
                data-footer-brand
                className="block pt-[0.12em] font-display-grotesk text-[clamp(4rem,10vw,9rem)] font-bold uppercase leading-[0.8] tracking-[-0.055em]"
              >
                ÉLAN
              </span>
            </span>
            <span
              data-footer-subbrand
              className="mt-5 block font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-[#A69F94] sm:text-[13px]"
            >
              Medical Aesthetics
            </span>
          </Link>
        </div>

        <nav
          aria-label="Footer navigation"
          className="mt-16 grid grid-cols-1 gap-12 border-t border-[#FBF9F5]/15 pt-12 sm:mt-20 sm:grid-cols-3 sm:gap-8 sm:pt-14 lg:mt-24 lg:grid-cols-12 lg:gap-12 lg:pt-16"
        >
          {FOOTER_GROUPS.map((group) => (
            <div
              key={group.label}
              data-footer-group
              className={group.className}
            >
              <h2 className="mb-6 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8C867D]">
                {group.label}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group/link inline-flex min-h-8 items-center text-[15px] text-[#C9C3BA] outline-none transition-transform duration-300 hover:translate-x-[3px] hover:text-[#FBF9F5] focus-visible:translate-x-[3px] focus-visible:text-[#FBF9F5] motion-reduce:transform-none motion-reduce:duration-0"
                    >
                      <span className="relative pb-1 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 group-hover/link:after:scale-x-100 group-focus-visible/link:after:scale-x-100 motion-reduce:after:duration-0">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div
          data-footer-bottom
          className="mt-16 flex flex-col gap-5 border-t border-[#FBF9F5]/15 pt-7 font-mono text-[12px] uppercase tracking-[0.15em] text-[#8C867D] sm:mt-20 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>© {currentYear} ÉLAN Medical Aesthetics</p>
          <Link
            href="#top"
            className="group/top inline-flex min-h-8 w-fit items-center gap-3 outline-none transition-colors duration-300 hover:text-[#FBF9F5] focus-visible:text-[#FBF9F5] motion-reduce:duration-0"
          >
            Return to top
            <span
              aria-hidden="true"
              className="text-[15px] transition-transform duration-300 group-hover/top:-translate-y-[2px] group-focus-visible/top:-translate-y-[2px] motion-reduce:transform-none motion-reduce:duration-0"
            >
              ↑
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
