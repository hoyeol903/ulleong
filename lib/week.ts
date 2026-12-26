import stored from "../data/weeks.json" with { type: "json" };
import { answers, finishedWeeks, QUESTIONS, tally, type Week } from "./genrank.ts";

export const WEEKS = stored as unknown as Week[];
export const LAST = WEEKS.at(-1)!;
export const day = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;

/** API에서 최신 측정 주를 받는다. 못 받으면 저장해둔 주를 쓰고 stale로 알린다 */
export async function current(): Promise<{ week: Week; stale: boolean }> {
  try {
    const [week] = await finishedWeeks(1);
    if (!week || week < LAST.week) return { week: LAST, stale: false };
    const q = Object.fromEntries(await Promise.all(Object.keys(QUESTIONS).map(async (s) => [s, tally((await answers(s, week)).map((a) => a.text))])));
    return { week: { week, q }, stale: false };
  } catch (e) {
    console.error("GenRank", e instanceof Error ? e.message : "오류");
    return { week: LAST, stale: true };
  }
}
export const carCount = (w: Week, id: string) => Object.entries(w.q).filter(([, t]) => t.cars[id]).map(([slug, t]) => ({ slug, n: t.cars[id], answers: t.answers }));
