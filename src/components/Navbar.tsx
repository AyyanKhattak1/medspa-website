"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type NavTone = "hero" | "light" | "dark";

const NAV_ITEMS = [
  { label: "Treatments", href: "#treatments", id: "treatments" },
  { label: "Results", href: "#results", id: "results" },
  { label: "Methodology", href: "#methodology", id: "methodology" },
  {
    label: "Medical Direction",
    href: "#practitioners",
    id: "practitioners",
  },
  { label: "Sanctuary", href: "#sanctuary", id: "sanctuary" },
] as const;

export default function Navbar() {
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navTone, setNavTone] = useState<NavTone>("hero");
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      firstMobileLinkRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        window.requestAnimationFrame(() => menuTriggerRef.current?.focus());
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".site-navbar a, .site-navbar button",
        ),
      ).filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const footer = document.querySelector("footer");

    const intersectsHeader = (element: Element | null, boundary = 80) => {
      if (!element) return false;
      const bounds = element.getBoundingClientRect();
      return bounds.top <= boundary && bounds.bottom > 0;
    };

    const syncNavigationState = () => {
      if (intersectsHeader(footer, 120)) {
        setNavTone("dark");
      } else if (intersectsHeader(hero)) {
        setNavTone("hero");
      } else {
        setNavTone("light");
      }

      if (intersectsHeader(hero) || intersectsHeader(footer, 120)) {
        setActiveSection(null);
        return;
      }

      const current = NAV_ITEMS.find(({ id }) => {
        const section = document.getElementById(id);
        if (!section) return false;
        const bounds = section.getBoundingClientRect();
        return bounds.top <= 104 && bounds.bottom > 104;
      });

      setActiveSection(current?.id ?? null);
    };

    const observer = new IntersectionObserver(syncNavigationState, {
      rootMargin: "-80px 0px -65% 0px",
      threshold: 0,
    });

    document
      .querySelectorAll("main > section, footer")
      .forEach((region) => observer.observe(region));

    syncNavigationState();
    const syncFrame = window.requestAnimationFrame(syncNavigationState);

    return () => {
      window.cancelAnimationFrame(syncFrame);
      observer.disconnect();
    };
  }, []);

  const usesLightInk = !menuOpen && (navTone === "hero" || navTone === "dark");
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`site-navbar fixed inset-x-0 top-0 z-50 flex h-[4.5rem] items-center border-b transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-20 ${
        menuOpen
          ? "border-[#141312]/10 bg-[#FBF9F5]"
          : navTone === "hero"
            ? "border-transparent bg-[linear-gradient(180deg,rgba(20,19,18,0.28)_0%,rgba(20,19,18,0.08)_62%,transparent_100%)]"
            : navTone === "dark"
              ? "border-white/10 bg-[#141312]/92 backdrop-blur-[12px]"
              : "border-[#141312]/10 bg-[#FBF9F5]/88 shadow-[0_8px_28px_rgba(20,19,18,0.035)] backdrop-blur-[12px]"
      }`}
      data-tone={menuOpen ? "menu" : navTone}
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1720px] items-center justify-between px-[clamp(1.5rem,4.5vw,5rem)] lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Link
          href="#top"
          className="flex w-fit flex-col rounded-[1px] outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current"
          onClick={closeMenu}
        >
          <span
            className={`font-display-grotesk text-[17px] font-bold uppercase leading-[0.9] tracking-[0.17em] transition-colors duration-300 md:text-[18px] ${
              usesLightInk ? "text-white" : "text-[#141312]"
            }`}
          >
            Élan
          </span>
          <span
            className={`mt-1.5 text-[9px] font-medium uppercase leading-none tracking-[0.22em] transition-colors duration-300 md:text-[10px] ${
              usesLightInk ? "text-white/62" : "text-[#777169]"
            }`}
          >
            Medical Aesthetics
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className={`hidden items-center gap-[clamp(1.15rem,1.9vw,2.25rem)] text-[12px] font-medium uppercase tracking-[0.12em] transition-colors duration-300 lg:flex ${
            usesLightInk ? "text-white" : "text-[#141312]"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`group relative rounded-[1px] py-2 outline-none transition-opacity duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current ${
                  isActive ? "opacity-100" : "opacity-72 hover:opacity-100"
                }`}
              >
                <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[2px] group-focus-visible:translate-x-[2px] motion-reduce:transform-none">
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 left-0 h-px w-5 origin-left bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-self-end">
          <a
            href="#essentials"
            className={`group relative hidden min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[1px] border px-[18px] py-3 text-[12px] font-medium uppercase tracking-[0.12em] outline-none transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 lg:inline-flex ${
              usesLightInk
                ? "border-white/38 text-white hover:border-white hover:bg-white hover:text-[#141312] focus-visible:outline-white"
                : "border-[#141312]/28 text-[#141312] hover:border-[#141312] hover:bg-[#141312] hover:text-[#FBF9F5] focus-visible:outline-[#141312]"
            }`}
          >
            <span>Reserve Consultation</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transform-none"
            >
              →
            </span>
          </a>

          <button
            ref={menuTriggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className={`group inline-flex min-h-11 min-w-11 items-center justify-end rounded-[1px] text-[12px] font-medium uppercase tracking-[0.14em] outline-none transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 lg:hidden ${
              usesLightInk
                ? "text-white focus-visible:outline-white"
                : "text-[#141312] focus-visible:outline-[#141312]"
            }`}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="relative pb-1 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 group-hover:after:scale-x-50 group-focus-visible:after:scale-x-50 motion-reduce:after:transition-none">
              {menuOpen ? "Close" : "Menu"}
            </span>
          </button>
        </div>
      </div>

      <nav
        ref={mobileMenuRef}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-10 overflow-y-auto bg-[#FBF9F5] px-[clamp(1.5rem,6vw,3rem)] pb-10 pt-[calc(4.5rem+clamp(3.5rem,9vh,6rem))] text-[#141312] transition-[clip-path,opacity,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:hidden ${
          menuOpen
            ? "visible opacity-100 [clip-path:inset(0_0_0_0)]"
            : "invisible pointer-events-none opacity-0 [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="mx-auto flex min-h-[calc(100dvh-4.5rem-clamp(3.5rem,9vh,6rem)-2.5rem)] w-full max-w-[46rem] flex-col">
          <div className="border-t border-[#141312]/14 pt-5">
            {NAV_ITEMS.map((item, index) => {
              const isActive = activeSection === item.id;

              return (
                <div key={item.id} className="overflow-hidden py-1">
                  <Link
                    ref={index === 0 ? firstMobileLinkRef : undefined}
                    href={item.href}
                    tabIndex={menuOpen ? 0 : -1}
                    aria-current={isActive ? "location" : undefined}
                    className="group flex min-h-14 items-center gap-4 rounded-[1px] py-1 font-display-grotesk text-[clamp(1.9rem,8.5vw,3.6rem)] font-bold uppercase leading-[0.95] tracking-[-0.045em] outline-none transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#141312] motion-reduce:transition-none"
                    style={{
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "translateY(0)" : "translateY(105%)",
                      transitionDelay: menuOpen ? `${100 + index * 55}ms` : "0ms",
                    }}
                    onClick={closeMenu}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px bg-current transition-[width,opacity] duration-300 ${
                        isActive
                          ? "w-7 opacity-100"
                          : "w-0 opacity-0 group-hover:w-5 group-hover:opacity-50 group-focus-visible:w-5 group-focus-visible:opacity-50"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="mt-auto overflow-hidden pt-10">
            <a
              href="#essentials"
              tabIndex={menuOpen ? 0 : -1}
              className="group inline-flex min-h-12 items-center gap-3 rounded-[1px] border border-[#141312]/30 px-[18px] py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-[#141312] outline-none transition-[transform,opacity,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#141312] hover:bg-[#141312] hover:text-[#FBF9F5] focus-visible:border-[#141312] focus-visible:bg-[#141312] focus-visible:text-[#FBF9F5] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#141312] motion-reduce:transition-none"
              style={{
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateY(0)" : "translateY(100%)",
                transitionDelay: menuOpen ? "410ms" : "0ms",
              }}
              onClick={closeMenu}
            >
              <span>Reserve Consultation</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transform-none"
              >
                →
              </span>
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
