"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { whenBooted } from "@/lib/boot";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Thin client component: exists only to give GSAP a real DOM + a scope.
// The markup (hero, grid, cards) arrives as server-rendered `children`.
export default function GsapScope({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      // The hero + stats sit above the fold, so they'd otherwise animate while
      // hidden behind the boot screen. Hide them now and reveal once boot ends.
      gsap.set([".hero-eyebrow", ".hero-title", ".hero-subtitle", ".stat-item"], {
        autoAlpha: 0,
      });

      let split: SplitText | undefined;
      const playIntro = contextSafe!(() => {
        // Hero title, char by char (SplitText wraps each letter in a span).
        gsap.set(".hero-title", { autoAlpha: 1 });
        split = SplitText.create(".hero-title", {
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

        // Eyebrow + subtitle rise in.
        gsap.fromTo(
          [".hero-eyebrow", ".hero-subtitle"],
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" },
        );

        // Stat tiles rise in, then the numbers count up from 0.
        gsap.fromTo(
          ".stat-item",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" },
        );
        scope
          .current!.querySelectorAll<HTMLElement>(".stat-number")
          .forEach((el) => {
            gsap.from(el, {
              textContent: 0,
              duration: 1.6,
              ease: "power1.out",
              snap: { textContent: 1 }, // round to integers
            });
          });
      });
      const unsub = whenBooted(playIntro);

      // ── Type marquee: infinite loop. The list is duplicated (x2),
      //    so moving -50% of its width is a seamless join. ──────────
      gsap.to(".type-marquee", {
        xPercent: -50,
        duration: 20,
        ease: "none",
        repeat: -1,
      });

      // ── Featured: each panel reveals as it scrolls into view (below the
      //    fold, so these wait for scroll — never covered by the boot). ──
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

      return () => {
        unsub();
        split?.revert(); // restore the <h1> without the spans
      };
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
