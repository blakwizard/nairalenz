"use client";

import { useSyncExternalStore } from "react";

/**
 * Demo session state, kept in sessionStorage so it survives page changes
 * (and a refresh) but disappears when the tab closes — like the real product
 * before labels are saved.
 */
export type Session = {
  /** "mine" | "someone" | undefined — the "Is this your own account?" check */
  self?: "mine" | "someone";
  /** Answer per question id; "skip" means not sure */
  answers: Record<string, string>;
  remember: Record<string, boolean>;
  /** Category changes made in the drill-down. "__leftout" removes from the picture. */
  overrides?: { rows?: Record<string, string>; names?: Record<string, string> };
  /** Set once labels are saved with a one-time code */
  savedAs?: string;
  /** Which sample statement is loaded: 1 = Sep–Nov (first time), 2 = Dec–Jan (returning) */
  stmt?: 1 | 2;
};

const KEY = "nlz-session";
const empty: Session = { answers: {}, remember: {} };
let cache: Session | null = null;
const listeners = new Set<() => void>();

function read(): Session {
  if (cache) return cache;
  try {
    const raw = sessionStorage.getItem(KEY);
    cache = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    cache = empty;
  }
  return cache!;
}

export function setSession(update: (s: Session) => Session) {
  cache = update(read());
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((l) => l());
}

export function resetSession() {
  setSession(() => empty);
}

export function useSession(): Session {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => empty,
  );
}
