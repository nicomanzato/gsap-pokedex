"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Thin client component: exists only to give GSAP a real DOM + a scope.
// The markup (hero, grid, cards) arrives as server-rendered `children`.
export default function GsapScope({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // ── Hero: "Pokédex" char by char with SplitText ─────────────
      // SplitText wraps each letter in a <span> (split.chars) so they
      // can be animated individually. revert() in the cleanup restores
      // the original DOM (important for re-render / font swap).
      const split = SplitText.create(".hero-title", {
        type: "chars",
        charsClass: "hero-char", // see globals.css: per-letter gradient
      });
      gsap.from(split.chars, {
        yPercent: 100,
        opacity: 0,
        rotateX: -90,
        stagger: 0.05,
        duration: 0.8,
        ease: "back.out(1.7)",
      });

      // ── Stats: count-up from 0 → data-target when it enters view ─
      gsap.utils
        .toArray<HTMLElement>(scope.current!.querySelectorAll(".stat-number"))
        .forEach((el) => {
          gsap.from(el, {
            textContent: 0,
            duration: 1.6,
            ease: "power1.out",
            snap: { textContent: 1 }, // round to integers
            scrollTrigger: { trigger: el, start: "top 85%" },
          });
        });

      // ── Type marquee: infinite loop. The list is duplicated (x2),
      //    so moving -50% of its width is a seamless join. ──────────
      gsap.to(".type-marquee", {
        xPercent: -50,
        duration: 20,
        ease: "none",
        repeat: -1,
      });

      // ── Featured: each panel reveals as it scrolls into view. Text
      //    slides in from the outer side (alternating), art scales up. ──
      gsap.utils
        .toArray<HTMLElement>(scope.current!.querySelectorAll(".featured-panel"))
        .forEach((panel, i) => {
          const dir = i % 2 === 0 ? 1 : -1; // matches the alternating layout
          const st = { trigger: panel, start: "top 75%" };
          gsap.from(panel.querySelector(".featured-info"), {
            x: 40 * dir,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: st,
          });
          gsap.from(panel.querySelector(".featured-art"), {
            scale: 0.8,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: st,
          });
        });

      // (Grid stagger + hover tilt live in PokedexGrid — it's a client
      //  component with its own scope.)

      // ── Footer: reveal at the end ────────────────────────────────
      gsap.from(".footer-cta", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".footer-cta", start: "top 90%" },
      });

      return () => split.revert(); // restore the <h1> without the spans
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
