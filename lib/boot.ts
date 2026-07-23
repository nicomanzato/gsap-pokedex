// Tiny boot signal shared between BootScreen (which fires it) and GsapScope
// (which waits for it), so the on-load animations start after the power-on
// sequence finishes instead of playing hidden underneath it.
let booted = false;
const waiters: (() => void)[] = [];

export function markBooted() {
  if (booted) return;
  booted = true;
  waiters.splice(0).forEach((f) => f());
}

// Runs cb now if already booted, otherwise once boot finishes. Returns an
// unsubscribe so a component can drop out cleanly if it unmounts first.
export function whenBooted(cb: () => void): () => void {
  if (booted) {
    cb();
    return () => {};
  }
  waiters.push(cb);
  return () => {
    const i = waiters.indexOf(cb);
    if (i >= 0) waiters.splice(i, 1);
  };
}
