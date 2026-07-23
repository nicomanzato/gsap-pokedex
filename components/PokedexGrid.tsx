"use client";

import { type MouseEvent, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type Pokemon, TYPE_COLORS } from "@/lib/pokemon";
import Pokeball from "@/components/Pokeball";
import DexEntry from "@/components/DexEntry";
import SpriteViewport from "@/components/SpriteViewport";
import TypeBadge from "@/components/TypeBadge";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger);

// Interactive grid: type filter (Flip) + name/number search + hover tilt, and
// a full dex entry that opens with a shared-element Flip from the clicked card.
export default function PokedexGrid({ pokemon }: { pokemon: Pokemon[] }) {
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const openState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  const types = [...new Set(pokemon.flatMap((p) => p.types))].sort();
  const q = query.trim().toLowerCase();
  const isHidden = (p: Pokemon) =>
    (active !== null && !p.types.includes(active)) ||
    (q !== "" &&
      !p.name.includes(q) &&
      !String(p.id).includes(q) &&
      !String(p.id).padStart(3, "0").includes(q));

  // Capture positions BEFORE the state change, then Flip animates from them.
  function filter(type: string | null) {
    flipState.current = Flip.getState(
      grid.current!.querySelectorAll(".pokemon-card"),
    );
    setActive(type);
  }

  // Open a dex entry, growing the sprite from the clicked card (shared element).
  function open(id: number) {
    openState.current = Flip.getState(`[data-flip-id="dex-${id}"]`);
    setSelected(id);
  }

  // Entrance stagger — runs once on mount.
  useGSAP(
    () => {
      gsap.from(".pokemon-card", {
        y: 60,
        opacity: 0,
        duration: 0.6,
        stagger: { amount: 0.8 },
        ease: "power2.out",
        scrollTrigger: { trigger: grid.current, start: "top 85%" },
      });
    },
    { scope: grid },
  );

  // Type filter Flip — all cards stay mounted (display toggles), so node
  // identity is stable and Flip tells staying cards from enter/leave.
  useGSAP(
    () => {
      if (!flipState.current) return;
      Flip.from(flipState.current, {
        duration: 0.5,
        ease: "power2.inOut",
        scale: true,
        absolute: true,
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

  // Shared-element open: the modal sprite (same data-flip-id) grows from the card.
  useGSAP(
    () => {
      if (selected === null || !openState.current) return;
      Flip.from(openState.current, {
        duration: 0.5,
        ease: "power2.inOut",
        absolute: true,
        scale: true,
      });
      openState.current = null;
    },
    { dependencies: [selected] },
  );

  return (
    <>
      {/* Search + type filter — both narrow the visible entries. */}
      <div className="mb-6 space-y-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="SEARCH NAME OR Nº…"
          className="w-full max-w-xs rounded-md border border-dex-red/30 bg-screen-2 px-3 py-2 font-mono text-sm uppercase tracking-wider text-lcd caret-lcd placeholder:text-white/25 focus:border-dex-red/60 focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <Chip label="All" active={active === null} onClick={() => filter(null)} />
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
      </div>

      <div
        ref={grid}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {pokemon.map((p) => (
          <Card key={p.id} p={p} hidden={isHidden(p)} onOpen={() => open(p.id)} />
        ))}
      </div>

      {selected !== null && (
        <DexEntry
          list={pokemon}
          id={selected}
          onClose={() => setSelected(null)}
          onNavigate={setSelected}
        />
      )}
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
      className="rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors"
      style={{
        borderColor: `${color}${active ? "" : "44"}`,
        background: active ? color : `${color}18`,
        color: active ? "#0a0f0d" : color,
      }}
    >
      {label}
    </button>
  );
}

function Card({
  p,
  hidden,
  onOpen,
}: {
  p: Pokemon;
  hidden: boolean;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const color = TYPE_COLORS[p.types[0]] ?? "#6366f1";

  // 3D tilt following the pointer. quickTo makes a reusable, GPU-friendly
  // setter that only tweens the *latest* target value — ideal for pointermove.
  const { contextSafe } = useGSAP(
    () => {
      const el = ref.current!;
      gsap.set(el, { transformPerspective: 600 });
      const rotY = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power3" });
      const rotX = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power3" });

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        rotY((e.clientX - r.left) / r.width - 0.5);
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

  // Click feedback: press the card in with a spring back, pulse a bright ring
  // in the type color, and open the entry (Flip captures the resting sprite
  // synchronously in onOpen, before this scale tween ticks).
  const handleClick = contextSafe((e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    gsap
      .timeline()
      .to(el, { scale: 0.94, duration: 0.1, ease: "power2.in" })
      .to(el, { scale: 1, duration: 0.4, ease: "back.out(2.5)" });
    const view = el.querySelector<HTMLElement>(".card-viewport");
    if (view)
      gsap.fromTo(
        view,
        { boxShadow: `inset 0 0 0 1px ${color}33` },
        {
          boxShadow: `inset 0 0 0 3px ${color}`,
          duration: 0.14,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        },
      );
    onOpen();
  });

  return (
    <article
      ref={ref}
      onClick={handleClick}
      className="pokemon-card group relative cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm"
      style={hidden ? { display: "none" } : undefined}
    >
      {/* header: caught mark + entry number, type LED on the right */}
      <div className="mb-2 flex items-center justify-between">
        <span className="lcd flex items-center gap-1.5 text-xs">
          <Pokeball className="h-3.5 w-3.5" />
          Nº{String(p.id).padStart(3, "0")}
        </span>
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>

      {/* circular viewport — the mon seen through the dex screen */}
      <SpriteViewport
        color={color}
        className="card-viewport mx-auto h-32 w-32 sm:h-36 sm:w-36"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-flip-id={`dex-${p.id}`}
          src={p.artwork}
          alt={p.name}
          width={180}
          height={180}
          loading="lazy"
          className="h-24 w-24 object-contain drop-shadow-lg sm:h-28 sm:w-28"
        />
      </SpriteViewport>

      <h3 className="mt-3 text-base font-bold uppercase tracking-tight">
        {p.name}
      </h3>
      {p.genus && <p className="font-mono text-xs text-white/40">{p.genus}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {p.types.map((t) => (
          <TypeBadge key={t} type={t} className="rounded px-2 py-0.5 text-[10px]" />
        ))}
        <span className="ml-auto font-mono text-xs text-white/40">
          {p.total}
        </span>
      </div>
    </article>
  );
}
