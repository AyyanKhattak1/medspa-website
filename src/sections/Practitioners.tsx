"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Practitioner {
  id: string;
  index: string;
  name: string;
  role: string;
  image?: string;
  tone: string;
  placement: string;
}

const PRACTITIONERS: Practitioner[] = [
  {
    id: "profile-01",
    index: "01",
    name: "Practitioner Profile 01",
    role: "Clinic-approved biography pending",
    tone: "portrait-tone-lead",
    placement: "practitioner-story-elena",
  },
  {
    id: "profile-02",
    index: "02",
    name: "Practitioner Profile 02",
    role: "Clinic-approved biography pending",
    tone: "portrait-tone-two",
    placement: "practitioner-story-julian",
  },
  {
    id: "profile-03",
    index: "03",
    name: "Practitioner Profile 03",
    role: "Clinic-approved biography pending",
    tone: "portrait-tone-three",
    placement: "practitioner-story-marcus",
  },
];

function Portrait({ practitioner }: { practitioner: Practitioner }) {
  const [imageAvailable, setImageAvailable] = useState(Boolean(practitioner.image));

  return (
    <div className={`practitioner-portrait ${practitioner.tone}`}>
      {!imageAvailable && (
        <span className="sr-only">Practitioner portrait pending client asset</span>
      )}
      {imageAvailable && practitioner.image && (
        <Image
          src={practitioner.image}
          alt={`${practitioner.name}, ${practitioner.role}`}
          fill
          sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 70vw, 56vw"
          className="practitioner-image"
          onError={() => setImageAvailable(false)}
        />
      )}
      <span aria-hidden="true" className="portrait-fallback-mark">
        {practitioner.index}
      </span>
    </div>
  );
}

function PractitionerDetails({ practitioner }: { practitioner: Practitioner }) {
  return (
    <div className="practitioner-details">
      <p className="practitioner-index">{practitioner.index}</p>
      <div className="practitioner-name-mask">
        <h3>
          <span data-practitioner-name>{practitioner.name}</span>
        </h3>
      </div>
      <div className="practitioner-role-mask">
        <p data-practitioner-role className="practitioner-role">
          {practitioner.role}
        </p>
      </div>
      <span aria-hidden="true" className="practitioner-rule" />
    </div>
  );
}

export default function Practitioners() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      const stories = gsap.utils.toArray<HTMLElement>("[data-practitioner-story]");
      const intro = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      intro.from("[data-practitioners-intro]", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      });

      const entranceOffsets = [30, 50, 38];
      const entranceX = [0, 18, -12];

      const setActiveStory = (activeStory: HTMLElement) => {
        stories.forEach((story) => {
          story.dataset.active = story === activeStory ? "true" : "false";
        });
      };

      stories.forEach((story, index) => {
        const mask = story.querySelector<HTMLElement>("[data-practitioner-mask]");
        const portrait = story.querySelector<HTMLElement>(".practitioner-portrait");
        const name = story.querySelector<HTMLElement>("[data-practitioner-name]");
        const role = story.querySelector<HTMLElement>("[data-practitioner-role]");

        if (!mask || !portrait || !name || !role) return;

        const reveal = gsap.timeline({
          scrollTrigger: {
            trigger: story,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });

        reveal.from(mask, {
          clipPath: "inset(0 0 100% 0)",
          y: entranceOffsets[index],
          x: entranceX[index],
          duration: 1.15,
          ease: "power3.inOut",
        });
        reveal.from(
          portrait,
          {
            scale: 1.04,
            duration: 1.2,
            ease: "power3.out",
          },
          "<"
        );
        reveal.from(
          name,
          {
            yPercent: 105,
            duration: 0.78,
            ease: "power3.out",
          },
          "-=0.46"
        );
        reveal.from(
          role,
          {
            y: 12,
            opacity: 0,
            duration: 0.62,
            ease: "power2.out",
          },
          "-=0.66"
        );

        ScrollTrigger.create({
          trigger: story,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveStory(story),
          onEnterBack: () => setActiveStory(story),
        });
      });

      media.add("(min-width: 1024px)", () => {
        const parallaxRates = [-2.5, -1.4, -4.5];

        stories.forEach((story, index) => {
          const parallax = story.querySelector<HTMLElement>("[data-practitioner-parallax]");
          if (!parallax) return;

          gsap.fromTo(
            parallax,
            { yPercent: Math.abs(parallaxRates[index]) },
            {
              yPercent: parallaxRates[index],
              ease: "none",
              scrollTrigger: {
                trigger: story,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            }
          );
        });
      });
    }, section);

    return () => {
      media.revert();
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-practitioners-section
      id="practitioners"
      aria-labelledby="practitioners-title"
      className="practitioners-section"
    >
      <div className="practitioners-inner">
        <header data-practitioners-intro className="practitioners-intro">
          <p className="section-microtype">Clinical Team</p>
          <div className="practitioners-intro-copy">
            <h2 id="practitioners-title" className="font-display-grotesk">
              Practitioner
              <br />
              <span>Profiles.</span>
            </h2>
            <p>Verified credentials and biographies will be added before launch.</p>
          </div>
        </header>

        <div className="practitioners-editorial-canvas">
          {PRACTITIONERS.map((practitioner, index) => (
            <article
              key={practitioner.id}
              data-practitioner-story={practitioner.id}
              data-active={index === 0 ? "true" : "false"}
              className={`practitioner-story ${practitioner.placement}`}
            >
              <div className="practitioner-visual-shell">
                <div data-practitioner-parallax className="practitioner-parallax">
                  <div data-practitioner-mask className="practitioner-image-mask">
                    <div className="practitioner-hover-layer">
                      <Portrait practitioner={practitioner} />
                    </div>
                  </div>
                </div>
              </div>
              <PractitionerDetails practitioner={practitioner} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
