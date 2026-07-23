"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type Pokemon, TYPE_COLORS } from "@/lib/pokemon";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger);

// Interactive grid: type filter (Flip) + per-card 3D tilt (quickTo).
export default function PokedexGrid({ pokemon }: { pokemon: Pokemon[] }) {
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const [active, setActive] = useState<string | null>(null);

  const types = [...new Set(pokemon.flatMap((p) => p.types))].sort();

  // Capture positions BEFORE the state change, then Flip animates from them.
  function filter(type: string | null) {
    flipState.current = Flip.getState(
      grid.current!.querySelectorAll(".pokemon-card"),
    );
    setActive(type);
  }

  // Entrance stagger — runs once on mount.
  useGSAP(
    () => {
      gsap.from(".pokemon-card", {
        y: 60,
        opacity: 0,
        duration: 0.6,
        stagger: { amount: 0.8 }, // spread the whole cascade over 0.8s, not per-card
        ease: "power2.out",
        scrollTrigger: { trigger: grid.current, start: "top 85%" },
      });
    },
    { scope: grid },
  );

  // Flip — reruns whenever `active` changes (skips the first render).
  // All cards stay mounted; we only toggle display, so node identity is stable
  // and Flip reliably tells apart "staying" (reposition) from enter/leave.
  useGSAP(
    () => {
      if (!flipState.current) return;
      Flip.from(flipState.current, {
        duration: 0.5,
        ease: "power2.inOut",
        scale: true,
        absolute: true, // take moving cards out of flow so reflow doesn't fight the tween
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, scale: 0 },
            { opacity: 1, scale: 1, duration: 0.4 },
          ),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0, duration: 0.4 }),
      });
    },
    { dependencies: [active], scope: grid },
  );

  return (
    <>
      {/* Filter bar — clicking a chip triggers the Flip re-layout. */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Chip
          label="All"
          active={active === null}
          onClick={() => filter(null)}
        />
        {types.map((t) => (
          <Chip
            key={t}
            label={t}
            color={TYPE_COLORS[t]}
            active={active === t}
            onClick={() => filter(t)}
          />
        ))}
      </div>

      <div
        ref={grid}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {pokemon.map((p) => (
          <Card
            key={p.id}
            p={p}
            hidden={active !== null && !p.types.includes(active)}
          />
        ))}
      </div>
    </>
  );
}

function Chip({
  label,
  color = "#6366f1",
  active,
  onClick,
}: {
  label: string;
  color?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition-colors"
      style={{
        borderColor: `${color}${active ? "" : "44"}`,
        background: active ? color : `${color}18`,
        color: active ? "#0b0b14" : color,
      }}
    >
      {label}
    </button>
  );
}

function Card({ p, hidden }: { p: Pokemon; hidden: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const color = TYPE_COLORS[p.types[0]] ?? "#6366f1";

  // 3D tilt following the pointer. quickTo makes a reusable, GPU-friendly
  // setter that only tweens the *latest* target value — ideal for pointermove.
  useGSAP(
    () => {
      const el = ref.current!;
      gsap.set(el, { transformPerspective: 600 });
      const rotY = gsap.quickTo(el, "rotationY", {
        duration: 0.4,
        ease: "power3",
      });
      const rotX = gsap.quickTo(el, "rotationX", {
        duration: 0.4,
        ease: "power3",
      });

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        rotY((e.clientX - r.left) / r.width - 0.5); // -0.5..0.5
        rotX(-((e.clientY - r.top) / r.height - 0.5));
      };
      const onLeave = () => {
        rotY(0);
        rotX(0);
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref },
  );

  return (
    <article
      ref={ref}
      className="pokemon-card group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm"
      style={hidden ? { display: "none" } : undefined}
    >
      {/* type-color glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-500 group-hover:opacity-70"
        style={{
          background: `radial-gradient(140px 140px at 50% 0%, ${color}55, transparent 70%)`,
        }}
      />
      <div className="relative">
        <span className="text-xs font-mono text-white/30">
          #{String(p.id).padStart(3, "0")}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.artwork}
          alt={p.name}
          width={180}
          height={180}
          loading="lazy"
          className="mx-auto h-32 w-32 object-contain drop-shadow-lg sm:h-40 sm:w-40"
        />
        <h3 className="mt-2 text-lg font-semibold capitalize">{p.name}</h3>
        {p.genus && <p className="text-xs text-white/40">{p.genus}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {p.types.map((t) => (
            <span
              key={t}
              className="rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
              style={{
                background: `${TYPE_COLORS[t] ?? color}22`,
                color: TYPE_COLORS[t] ?? color,
              }}
            >
              {t}
            </span>
          ))}
          <span className="ml-auto self-center text-xs font-mono text-white/40">
            {p.total}
          </span>
        </div>
      </div>
    </article>
  );
}
