import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, MINUTE);
  return () => clearInterval(id);
}

const getSnapshot = () => Math.floor(Date.now() / MINUTE);
const getServerSnapshot = () => null;

/**
 * Current time (minute precision) for client components.
 * Returns `null` during prerender/hydration so the build never reads the clock
 * (required with `cacheComponents`) and server/client markup stays identical.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore<number | null>(subscribe, getSnapshot, getServerSnapshot);
  return minute === null ? null : new Date(minute * MINUTE);
}
