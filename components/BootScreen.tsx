"use client";

import { useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
import { markBooted } from "@/lib/boot";
import { StatusLeds } from "@/components/DexBar";

gsap.registerPlugin(useGSAP, TextPlugin);

// Power-on overlay: LEDs boot, a scanline sweeps, the readout types out, then
// the screen fades to reveal the page. Plays once per load; skipped if the
// visitor prefers reduced motion.
export default function BootScreen({ count }: { count: number }) {
  const [done, setDone] = useState(false);

  const finish = () => {
    markBooted(); // release the on-load animations gated in GsapScope
    setDone(true);
  };

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const tl = gsap.timeline({ onComplete: finish });
    tl.set(".boot-line", { text: "" })
      .from(".boot .dex-led", {
        opacity: 0,
        scale: 0,
        stagger: 0.12,
        ease: "back.out(2)",
      })
      .fromTo(
        ".boot-scan",
        { yPercent: -120 },
        { yPercent: 520, duration: 0.9, ease: "power1.inOut" },
        0.1,
      )
      .to(
        ".boot-line",
        { text: `LOADING… ${count} ENTRIES`, duration: 1, ease: "none" },
        0.35,
      )
      .to(".boot", { opacity: 0, duration: 0.5, delay: 0.35 });

    // Safety net: if rAF is paused (backgrounded tab), still dismiss the boot.
    const fallback = setTimeout(finish, 4000);
    return () => clearTimeout(fallback);
  });

  if (done) return null;

  return (
    <div className="boot fixed inset-0 z-[100] flex items-center justify-center bg-background">
      <div className="relative w-72 overflow-hidden rounded-2xl border border-dex-red/40 bg-screen-2 p-6">
        {/* scanline sweep */}
        <div
          className="boot-scan pointer-events-none absolute inset-x-0 top-0 h-10"
          style={{
            background:
              "linear-gradient(180deg, transparent, rgba(159,232,112,0.25), transparent)",
          }}
        />
        <div className="flex items-center gap-2">
          <StatusLeds />
          <span className="ml-auto font-mono text-[10px] tracking-widest text-white/40">
            PKDX-OS
          </span>
        </div>
        <div className="boot-line lcd mt-6 min-h-[1.25rem] text-sm" />
      </div>
    </div>
  );
}
