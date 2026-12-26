import type { Trip } from "./ride.ts";
/** 시승 기록은 이 휴대폰에만 둔다 */
const KEY = "ulleong.trips";
export function loadTrips(): Trip[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((t) => t?.id && Array.isArray(t.runs) && t.runs.length && t.runs.every((r: { marks?: unknown; line?: unknown }) => Array.isArray(r?.marks) && Array.isArray(r?.line))) : [];
  } catch { return []; }
}
const write = (t: Trip[]) => { try { localStorage.setItem(KEY, JSON.stringify(t)); return true; } catch { return false; } };
export const saveTrip = (trip: Trip) => write([trip, ...loadTrips().filter((t) => t.id !== trip.id)].slice(0, 20));
export const removeTrip = (id: string) => write(loadTrips().filter((t) => t.id !== id));
