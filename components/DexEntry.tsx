"use client";

import { useCallback, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type Pokemon, TYPE_COLORS } from "@/lib/pokemon";
import Pokeball from "@/components/Pokeball";
import DexBar from "@/components/DexBar";
import SpriteViewport from "@/components/SpriteViewport";
import TypeBadge from "@/components/TypeBadge";

gsap.registerPlugin(useGSAP);

// Full dex entry overlay. The sprite's grow-in is animated by Flip from the
// clicked card (see PokedexGrid); here we fade the shell + play the cry.
export default function DexEntry({
  list,
  id,
  onClose,
  onNavigate,
}: {
  list: Pokemon[];
  id: number;
  onClose: () => void;
  onNavigate: (id: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const i = list.findIndex((p) => p.id === id);
  const p = list[i];
  const color = TYPE_COLORS[p.types[0]] ?? "#6366f1";

  const goPrev = useCallback(() => {
    if (i > 0) onNavigate(list[i - 1].id);
  }, [i, list, onNavigate]);
  const goNext = useCallback(() => {
    if (i < list.length - 1) onNavigate(list[i + 1].id);
  }, [i, list, onNavigate]);

  const playCry = useCallback(() => {
    if (!p.cry) return;
    const a = new Audio(p.cry);
    a.volume = 0.35;
    a.play().catch(() => {});
  }, [p.cry]);

  // Cry on open and whenever the entry changes.
  useEffect(() => {
    playCry();
  }, [playCry]);

  // Keyboard: Esc closes, ← / → navigate.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, onClose]);

  // Open: backdrop fades, then the panel "powers on" (scale + overshoot). Once.
  useGSAP(
    () => {
      gsap
        .timeline()
        .from(".dex-backdrop", { autoAlpha: 0, duration: 0.25 })
        .from(
          ".dex-shell",
          { scale: 0.9, autoAlpha: 0, duration: 0.45, ease: "back.out(1.5)" },
          0,
        );
    },
    { scope: root },
  );

  // Content + stat bars — replays on open AND on every prev/next change:
  // the info rises in, then the stat bars fill from 0 like a readout loading.
  useGSAP(
    () => {
      gsap
        .timeline({ delay: 0.15 })
        .from(".dex-info > *", {
          y: 14,
          autoAlpha: 0,
          duration: 0.2,
          stagger: 0.05,
          ease: "power2.out",
        })
        .from(
          ".stat-row",
          {
            x: -10,
            autoAlpha: 0,
            duration: 0.3,
            stagger: 0.05,
            ease: "power2.out",
          },
          "-=0.2",
        )
        .from(
          ".stat-bar",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.5,
            stagger: 0.05,
            ease: "power2.out",
          },
          "<",
        );
    },
    { scope: root, dependencies: [id] },
  );

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <div
        className="dex-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="dex-shell relative z-10 max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-dex-red/40 bg-screen-2"
        style={{ boxShadow: `0 0 60px ${color}22` }}
      >
        {/* device header strip */}
        <DexBar className="sticky top-0 z-10" lensSize="h-7 w-7">
          <button
            onClick={onClose}
            className="ml-auto font-mono text-xs tracking-wider text-white/90 hover:text-white"
          >
            CLOSE ✕
          </button>
        </DexBar>

        <div className="grid gap-6 p-6 sm:grid-cols-[240px_1fr] sm:p-8">
          {/* sprite viewport (Flip target) */}
          <SpriteViewport
            color={color}
            glow
            className="mx-auto h-56 w-56 self-start"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-flip-id={`dex-${p.id}`}
              src={p.artwork}
              alt={p.name}
              className="h-44 w-44 object-contain drop-shadow-2xl"
            />
          </SpriteViewport>

          <div className="dex-info">
            <div className="lcd flex items-center gap-2 text-sm">
              <Pokeball className="h-4 w-4" />
              Nº{String(p.id).padStart(3, "0")}
            </div>
            <h2 className="mt-1 text-3xl font-bold uppercase tracking-tight sm:text-4xl">
              {p.name}
            </h2>
            <div className="mt-1 font-mono text-sm text-white/40">
              {p.genus || "Pokémon"}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {p.types.map((t) => (
                <TypeBadge
                  key={t}
                  type={t}
                  className="rounded px-2.5 py-0.5 text-[11px]"
                />
              ))}
              <button
                onClick={playCry}
                className="ml-auto rounded-md border border-white/15 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-white/70 hover:border-white/40 hover:text-white"
              >
                ▶ Cry
              </button>
            </div>

            <div className="mt-3 flex gap-8 font-mono text-sm text-white/60">
              <span>
                <span className="text-white/30">HT</span> {p.height.toFixed(1)}{" "}
                m
              </span>
              <span>
                <span className="text-white/30">WT</span> {p.weight.toFixed(1)}{" "}
                kg
              </span>
            </div>

            <p className="mt-3 max-w-prose text-sm text-white/60">
              <span className="lcd">»</span> {p.flavor}
            </p>

            <div className="mt-3 font-mono text-xs text-white/40">
              ABILITIES:{" "}
              <span className="capitalize text-white/70">
                {p.abilities.join(", ").replace(/-/g, " ")}
              </span>
            </div>
          </div>
        </div>

        {/* base stat bars */}
        <div className="border-t border-white/10 px-6 py-5 sm:px-8">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-white/40">
            Base stats
          </div>
          <div className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {p.stats.map((s) => (
              <div key={s.label} className="stat-row flex items-center gap-3">
                <span className="w-9 font-mono text-xs text-white/40">
                  {s.label}
                </span>
                <span className="lcd w-8 text-right text-xs tabular-nums">
                  {s.value}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="stat-bar h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (s.value / 200) * 100)}%`,
                      background: "var(--lcd)",
                      boxShadow: "0 0 8px var(--lcd)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* nav footer — the D-pad in spirit */}
        <div className="sticky bottom-0 flex items-center justify-between border-t border-white/10 bg-screen-2 px-6 py-3 font-mono text-xs sm:px-8">
          <button
            onClick={goPrev}
            disabled={i === 0}
            className="tracking-wider text-white/60 hover:text-white disabled:opacity-30"
          >
            ◀ PREV
          </button>
          <span className="text-white/30">
            {i + 1} / {list.length}
          </span>
          <button
            onClick={goNext}
            disabled={i === list.length - 1}
            className="tracking-wider text-white/60 hover:text-white disabled:opacity-30"
          >
            NEXT ▶
          </button>
        </div>
      </div>
    </div>
  );
}
