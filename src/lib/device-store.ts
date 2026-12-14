import { useSyncExternalStore } from "react";
import type { Profile } from "./opportunities";

// Profile and saved listings stay in this browser only (same keys as the original site).
const PROFILE_KEY = "aie-profile";
const SAVED_KEY = "aie-saved";
const EMPTY_SAVED: string[] = [];
const EMPTY_PROFILE: Profile = {};

const listeners = new Set<() => void>();
let savedCache: string[] | null = null;
let profileCache: Profile | null = null;

function emit() {
  savedCache = null;
  profileCache = null;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function readSaved(): string[] {
  if (savedCache) return savedCache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    savedCache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    savedCache = [];
  }
  return savedCache;
}

export function readProfile(): Profile {
  if (profileCache) return profileCache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}");
    profileCache = v && typeof v === "object" ? (v as Profile) : {};
  } catch {
    profileCache = {};
  }
  return profileCache;
}

export function useSaved(): string[] {
  return useSyncExternalStore(subscribe, readSaved, () => EMPTY_SAVED);
}

export function useProfile(): Profile {
  return useSyncExternalStore(subscribe, readProfile, () => EMPTY_PROFILE);
}

export function toggleSaved(id: string) {
  const s = [...readSaved()];
  const i = s.indexOf(id);
  if (i < 0) s.push(id);
  else s.splice(i, 1);
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable */
  }
  emit();
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
  emit();
}

export function clearProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* storage unavailable */
  }
  emit();
}

export function clearDeviceData() {
  try {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(SAVED_KEY);
    localStorage.removeItem("aie-live-jobs-v1");
  } catch {
    /* storage unavailable */
  }
  emit();
}
