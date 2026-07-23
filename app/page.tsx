import { getPokemon, TYPE_COLORS } from "@/lib/pokemon";
import GsapScope from "@/components/GsapScope";
import PokedexGrid from "@/components/PokedexGrid";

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
      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        {/* ── Hero ───────────────────────────────────────────── */}
        <header className="mb-24 text-center">
          <p className="hero-eyebrow mb-3 text-sm font-medium uppercase tracking-[0.3em] text-indigo-300/70">
            National Pokédex
          </p>
          <h1 className="hero-title bg-linear-to-b from-white to-white/50 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-7xl">
            Pokédex
          </h1>
          <p className="hero-subtitle mx-auto mt-5 max-w-md text-balance text-white/50">
            Explore {pokemon.length} Pokémon with their types, categories, base
            stats, and official descriptions.
          </p>
        </header>

        {/* ── Summary ────────────────────────────────────────── */}
        <section className="stats-band mb-24 grid grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          {[
            { label: "Pokémon", value: pokemon.length },
            { label: "Types", value: uniqueTypes },
            { label: "Max base stat", value: maxStat },
          ].map((s) => (
            <div key={s.label} className="stat-item">
              <div
                className="stat-number text-4xl font-bold tabular-nums sm:text-5xl"
                data-target={s.value}
              >
                {s.value}
              </div>
              <div className="mt-1 text-sm text-white/40">{s.label}</div>
            </div>
          ))}
        </section>

        {/* ── Types ──────────────────────────────────────────── */}
        {/* The list is duplicated (x2) for a seamless scroll. */}
        <section className="mb-24 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="type-marquee flex w-max gap-3">
            {[...allTypes, ...allTypes].map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="type-chip whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium capitalize"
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
        <h2 className="mb-6 text-2xl font-bold">Featured</h2>
        <section className="mb-24 space-y-8">
          {featured.map((p, i) => {
            const color = TYPE_COLORS[p.types[0]] ?? "#6366f1";
            const artFirst = i % 2 === 0; // even → art on the left
            const art = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.artwork}
                alt={p.name}
                width={400}
                height={400}
                className="featured-art mx-auto h-56 w-56 object-contain drop-shadow-2xl sm:h-72 sm:w-72"
              />
            );
            const info = (
              <div className="featured-info">
                <span className="text-sm font-medium uppercase tracking-widest text-white/40">
                  {p.genus || "Featured"}
                </span>
                <h3 className="mt-2 text-4xl font-bold capitalize sm:text-5xl">
                  {p.name}
                </h3>
                <p className="mt-4 max-w-sm text-white/50">{p.flavor}</p>
                <div className="mt-5 flex gap-2">
                  {p.types.map((t) => (
                    <span
                      key={t}
                      className="rounded-full px-3 py-1 text-sm font-medium capitalize"
                      style={{
                        background: `${TYPE_COLORS[t]}22`,
                        color: TYPE_COLORS[t],
                      }}
                    >
                      {t}
                    </span>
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
        <h2 className="grid-title mb-6 text-2xl font-bold">All</h2>
        <PokedexGrid pokemon={pokemon} />

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="footer-cta mt-24 rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center">
          <h2 className="text-3xl font-bold">Gotta catch &apos;em all</h2>
          <p className="mx-auto mt-3 max-w-md text-white/50">
            Data, sprites, and descriptions provided by{" "}
            <a
              href="https://pokeapi.co"
              className="text-indigo-300 underline-offset-4 hover:underline"
            >
              PokéAPI
            </a>
            .
          </p>
        </footer>
      </main>
    </GsapScope>
  );
}
