import { getPokemon, TYPE_COLORS } from "@/lib/pokemon";
import GsapScope from "@/components/GsapScope";
import PokedexGrid from "@/components/PokedexGrid";
import Pokeball from "@/components/Pokeball";
import BootScreen from "@/components/BootScreen";
import DexBar from "@/components/DexBar";
import SpriteViewport from "@/components/SpriteViewport";
import TypeBadge from "@/components/TypeBadge";

// Server Component: the fetch runs on the server, HTML arrives pre-rendered.
export default async function Home() {
  const pokemon = await getPokemon();

  // Derived data for the sections (all on the server).
  const FEATURED_IDS = [25, 4, 1, 7]; // Pikachu, Charmander, Bulbasaur, Squirtle
  const byId = new Map(pokemon.map((p) => [p.id, p]));
  const featured = FEATURED_IDS.map((id) => byId.get(id)).filter(
    Boolean,
  ) as typeof pokemon;
  const uniqueTypes = new Set(pokemon.flatMap((p) => p.types)).size;
  const maxStat = Math.max(...pokemon.map((p) => p.total));
  const allTypes = Object.keys(TYPE_COLORS);

  return (
    // GsapScope is the ONLY client component: it holds the refs and the useGSAP.
    // All markup below is server-rendered and passed through as children.
    <GsapScope>
      <BootScreen count={pokemon.length} />
      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        {/* ── Hero ───────────────────────────────────────────── */}
        <header className="relative mb-24 text-center">
          {/* Pokéball watermark */}
          <Pokeball
            strokeWidth={1.25}
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-105 w-105 -translate-x-1/2 -translate-y-1/2 text-white/[0.035]"
          />

          {/* Device status bar: lens + LEDs + readout */}
          <DexBar className="mx-auto mb-12 max-w-sm rounded-full">
            <span className="ml-auto font-mono text-xs font-medium tracking-wider text-white/90">
              NATIONAL DEX
            </span>
          </DexBar>

          <p className="hero-eyebrow lcd mb-3 text-xs uppercase tracking-[0.35em]">
            Kanto · Gen I
          </p>
          <h1 className="hero-title bg-linear-to-b from-white to-white/50 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-7xl">
            Pokédex
          </h1>
          <p className="hero-subtitle mx-auto mt-5 max-w-md text-balance text-white/50">
            Explore {pokemon.length} Pokémon with their types, categories, base
            stats, and official descriptions.
          </p>
        </header>

        {/* ── Summary · LCD readout tiles ────────────────────── */}
        <section className="stats-band mb-24 grid grid-cols-3 gap-4">
          {[
            { label: "Pokémon", value: pokemon.length },
            { label: "Types", value: uniqueTypes },
            { label: "Max base stat", value: maxStat },
          ].map((s) => (
            <div
              key={s.label}
              className="stat-item rounded-xl border border-dex-red/30 bg-screen-2 p-6 text-center"
            >
              <div
                className="stat-number lcd text-4xl font-bold tabular-nums sm:text-5xl"
                data-target={s.value}
              >
                {s.value}
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-widest text-white/40">
                {s.label}
              </div>
            </div>
          ))}
        </section>

        {/* ── Types ──────────────────────────────────────────── */}
        {/* The list is duplicated (x2) for a seamless scroll. */}
        <section className="mb-24 overflow-hidden mask-[linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="type-marquee flex w-max gap-3">
            {[...allTypes, ...allTypes].map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="type-chip whitespace-nowrap rounded-md border px-4 py-1.5 font-mono text-xs uppercase tracking-wider"
                style={{
                  borderColor: `${TYPE_COLORS[t]}44`,
                  background: `${TYPE_COLORS[t]}18`,
                  color: TYPE_COLORS[t],
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* ── Featured · panels revealed on scroll, sides alternate ── */}
        <h2 className="mb-6 flex items-center gap-3 font-mono text-sm uppercase tracking-[0.3em] text-white/60">
          <span className="h-3.5 w-1 bg-dex-red" /> Featured
        </h2>
        <section className="mb-24 space-y-8">
          {featured.map((p, i) => {
            const color = TYPE_COLORS[p.types[0]] ?? "#6366f1";
            const artFirst = i % 2 === 0; // even → art on the left
            const art = (
              <SpriteViewport
                color={color}
                glow
                className="mx-auto h-56 w-56 sm:h-72 sm:w-72"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.artwork}
                  alt={p.name}
                  width={400}
                  height={400}
                  className="featured-art h-48 w-48 object-contain drop-shadow-2xl sm:h-60 sm:w-60"
                />
              </SpriteViewport>
            );
            const info = (
              <div className="featured-info">
                <div className="lcd flex items-center gap-2 text-sm">
                  <Pokeball className="h-4 w-4" />
                  Nº{String(p.id).padStart(3, "0")}
                </div>
                <h3 className="mt-1 text-4xl font-bold uppercase tracking-tight sm:text-5xl">
                  {p.name}
                </h3>
                <div className="mt-1 font-mono text-sm text-white/40">
                  {p.genus || "Pokémon"}
                </div>
                <div className="mt-4 flex gap-8 font-mono text-sm text-white/60">
                  <span>
                    <span className="text-white/30">HT</span>{" "}
                    {p.height.toFixed(1)} m
                  </span>
                  <span>
                    <span className="text-white/30">WT</span>{" "}
                    {p.weight.toFixed(1)} kg
                  </span>
                </div>
                <p className="mt-4 max-w-sm text-white/50">
                  <span className="lcd">»</span> {p.flavor}
                </p>
                <div className="mt-5 flex gap-2">
                  {p.types.map((t) => (
                    <TypeBadge
                      key={t}
                      type={t}
                      className="rounded-md px-3 py-1 text-xs tracking-wider"
                    />
                  ))}
                </div>
              </div>
            );
            return (
              <article
                key={p.id}
                className="featured-panel grid items-center gap-8 overflow-hidden rounded-3xl border border-white/10 p-8 sm:grid-cols-2 sm:p-12"
                style={{
                  background: `radial-gradient(600px 300px at ${artFirst ? "80%" : "20%"} 0%, ${color}22, transparent 70%)`,
                }}
              >
                {artFirst ? (
                  <>
                    {art}
                    {info}
                  </>
                ) : (
                  <>
                    {info}
                    {art}
                  </>
                )}
              </article>
            );
          })}
        </section>

        {/* ── Listing (client: type filter with Flip + hover tilt) ── */}
        <h2 className="grid-title mb-6 flex items-center gap-3 font-mono text-sm uppercase tracking-[0.3em] text-white/60">
          <span className="h-3.5 w-1 bg-dex-red" /> All Entries
        </h2>
        <PokedexGrid pokemon={pokemon} />

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="footer-cta mt-24 rounded-3xl border border-dex-red/30 bg-screen-2 p-12 text-center">
          <div className="lcd text-sm">Nº{pokemon.length} · DEX COMPLETE</div>
          <h2 className="mt-2 text-3xl font-bold uppercase tracking-tight">
            Gotta catch &apos;em all
          </h2>
          <p className="mx-auto mt-3 max-w-md font-mono text-sm text-white/50">
            Data, sprites, and descriptions from{" "}
            <a
              href="https://pokeapi.co"
              className="text-lcd underline-offset-4 hover:underline"
            >
              PokéAPI
            </a>
          </p>
        </footer>
      </main>
    </GsapScope>
  );
}
