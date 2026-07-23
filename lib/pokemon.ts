// Data layer: runs on the server (called by the Server Component in app/page.tsx).
// PokéAPI needs no API key. Gen 1 data never changes, so we force-cache the
// fetches: Next stores them in its Data Cache (.next/cache) and reuses them
// across refreshes and builds instead of hitting PokéAPI every time.

export type Pokemon = {
  id: number;
  name: string;
  artwork: string;
  types: string[];
  total: number; // sum of base stats
  stats: { label: string; value: number }[]; // the six base stats
  abilities: string[];
  cry: string; // audio URL (.ogg)
  height: number; // metres
  weight: number; // kilograms
  genus: string; // category, e.g. "Seed Pokémon"
  flavor: string; // official Pokédex description
};

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "ATK",
  defense: "DEF",
  "special-attack": "SpA",
  "special-defense": "SpD",
  speed: "SPD",
};

// Prefer the English entry, fall back to Spanish if missing.
function pickLang<T extends { language: { name: string } }>(
  entries: T[],
): T | undefined {
  return (
    entries.find((e) => e.language.name === "en") ??
    entries.find((e) => e.language.name === "es")
  );
}

// The original 151 (Gen 1).
const IDS = Array.from({ length: 151 }, (_, i) => i + 1);

// Official per-type colors. Used for each card's glow/accent.
export const TYPE_COLORS: Record<string, string> = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C",
  grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1",
  ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746",
  steel: "#B7B7CE", fairy: "#D685AD",
};

export async function getPokemon(): Promise<Pokemon[]> {
  return Promise.all(
    IDS.map(async (id) => {
      // /pokemon → stats, types, sprite · /pokemon-species → category and description
      const [pRes, sRes] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, { cache: "force-cache" }),
        fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`, {
          cache: "force-cache",
        }),
      ]);
      if (!pRes.ok) throw new Error(`PokéAPI pokemon ${id}: ${pRes.status}`);
      if (!sRes.ok) throw new Error(`PokéAPI species ${id}: ${sRes.status}`);
      const d = await pRes.json();
      const s = await sRes.json();
      return {
        id: d.id,
        name: d.name,
        artwork: d.sprites.other["official-artwork"].front_default as string,
        types: d.types.map((t: { type: { name: string } }) => t.type.name),
        total: d.stats.reduce(
          (sum: number, s: { base_stat: number }) => sum + s.base_stat,
          0,
        ),
        stats: d.stats.map(
          (s: { base_stat: number; stat: { name: string } }) => ({
            label: STAT_LABELS[s.stat.name] ?? s.stat.name,
            value: s.base_stat,
          }),
        ),
        abilities: d.abilities.map(
          (a: { ability: { name: string } }) => a.ability.name,
        ),
        cry: d.cries?.latest ?? "",
        height: d.height / 10, // decimetres → m
        weight: d.weight / 10, // hectograms → kg
        genus: pickLang<{ genus: string; language: { name: string } }>(
          s.genera,
        )?.genus ?? "",
        flavor: (pickLang<{ flavor_text: string; language: { name: string } }>(
          s.flavor_text_entries,
        )?.flavor_text ?? "")
          .replace(/[\n\f\r]/g, " ") // PokéAPI embeds raw line breaks
          .trim(),
      };
    }),
  );
}
