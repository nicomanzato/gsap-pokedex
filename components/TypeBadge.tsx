import { TYPE_COLORS } from "@/lib/pokemon";

// A type pill tinted by its type color. Layout/size comes from `className`, so
// each place (card, featured panel, entry) sizes it to taste while the color
// logic stays in one spot.
export default function TypeBadge({
  type,
  className,
}: {
  type: string;
  className?: string;
}) {
  const color = TYPE_COLORS[type] ?? "#6366f1";
  return (
    <span
      className={`font-mono uppercase tracking-wide ${className ?? ""}`}
      style={{ background: `${color}22`, color }}
    >
      {type}
    </span>
  );
}
