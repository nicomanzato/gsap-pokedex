// The circular, type-tinted disc a sprite sits in — "seen through the dex
// screen." Used by the grid cards, the featured panels, and the entry modal.
// `children` is the sprite <img> (kept inline so callers control flip-id,
// lazy loading, sizing). `glow` adds the softer inner bloom used at large size.
export default function SpriteViewport({
  color,
  className,
  glow = false,
  children,
}: {
  color: string;
  className?: string;
  glow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative grid place-items-center rounded-full ${className ?? ""}`}
      style={{
        background: `radial-gradient(circle at 50% 38%, ${color}33, transparent 68%)`,
        boxShadow: glow
          ? `inset 0 0 0 1px ${color}40, inset 0 0 40px ${color}22`
          : `inset 0 0 0 1px ${color}33`,
      }}
    >
      {children}
    </div>
  );
}
