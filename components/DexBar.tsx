// The red device chrome, shared by the hero, the entry modal header, and
// (its LEDs) the boot screen. Styling for .dex-bar / .dex-lens / .dex-led
// lives in globals.css.

export function DexLens({ size = "h-10 w-10" }: { size?: string }) {
  return <span className={`dex-lens ${size}`} />;
}

export function StatusLeds() {
  return (
    <>
      <span className="dex-led dex-led--red" />
      <span className="dex-led dex-led--yellow" />
      <span className="dex-led dex-led--green" />
    </>
  );
}

// Red bar with lens + LEDs; `children` fills the right-hand side (a readout,
// a close button, etc.).
export default function DexBar({
  className,
  lensSize,
  children,
}: {
  className?: string;
  lensSize?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`dex-bar flex items-center gap-3 px-4 py-2.5 ${className ?? ""}`}>
      <DexLens size={lensSize} />
      <StatusLeds />
      {children}
    </div>
  );
}
