// Monochrome Poké Ball glyph. Uses currentColor, so it inherits the LCD green
// wherever it sits inside a `.lcd` element. The center hub is filled with the
// screen color so the band reads as an outline. Also used, faint and enlarged,
// as the hero watermark (pass a thinner strokeWidth there).
export default function Pokeball({
  className,
  strokeWidth = 2,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <circle cx="12" cy="12" r="3" fill="var(--background)" />
    </svg>
  );
}
