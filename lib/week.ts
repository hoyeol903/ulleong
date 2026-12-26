import stored from "../data/weeks.json" with { type: "json" };
import { answers, factsOf, finishedWeeks, GenRankError, QUESTIONS, tally, type Facts, type Stale, type Week } from "./genrank.ts";

export const WEEKS = stored as unknown as Week[];
export const LAST = WEEKS.at(-1)!;
export { day } from "./day.ts";

const why = (e: unknown): Stale => (e instanceof Error && e.name === "TimeoutError" ? "slow" : e instanceof GenRankError && e.message === "LIMIT" ? "limit" : e instanceof GenRankError && e.message === "EMPTY" ? "empty" : "fail");
/** API에서 최신 측정 주를 받는다. 못 받으면 저장해둔 주를 쓰고 이유를 stale로 알린다 */
export async function current(): Promise<Facts> {
  try {
    const [week] = await finishedWeeks(1);
    if (!week || week < LAST.week) return factsOf(LAST);
    const q = Object.fromEntries(await Promise.all(Object.keys(QUESTIONS).map(async (s) => [s, tally((await answers(s, week)).map((a) => a.text))])));
    return factsOf({ week, q });
  } catch (e) {
    console.error("GenRank", e instanceof Error ? e.message : "오류");
    return factsOf(LAST, why(e));
  }
}
/** 그 차가 나온 질문만 */
export const asksOf = (f: Facts, id: string) => Object.keys(f.asks).filter((s) => f.asks[s].cars.some(([c]) => c === id));
