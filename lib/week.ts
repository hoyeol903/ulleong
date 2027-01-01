import stored from "../data/weeks.json" with { type: "json" };
import { add, addDrive, answers, driveWeek, factsOf, finishedWeeks, GenRankError, NO_GAP, QUESTIONS, tally, type Count, type Facts, type Stale, type Week } from "./genrank.ts";

export const WEEKS = stored as unknown as Week[];
export const LAST = WEEKS.at(-1)!;
export { day } from "./day.ts";

const why = (e: unknown): Stale => (e instanceof Error && e.name === "TimeoutError" ? "slow" : e instanceof GenRankError && e.message === "LIMIT" ? "limit" : e instanceof GenRankError && e.message === "EMPTY" ? "empty" : "fail");
/** API에서 최신 측정 주를 받는다. 못 받으면 저장해둔 주를 쓰고 이유를 stale로 알린다 */
export async function current(): Promise<Facts> {
  const f = await latest(), d = driveAll(f), gap = { ...NO_GAP }, cars: Record<string, Count> = {};
  // 낮추는 법을 세지 않은 옛 주는 빼고, 더한 주의 처음과 끝을 함께 적는다
  const list = [...WEEKS.filter((w) => w.week !== f.week).map((w) => factsOf(w)), f].filter((w) => w.gap);
  for (const w of list) {
    add(gap, w.gap!);
    for (const [id, c] of Object.entries(w.cars)) add((cars[id] ??= { n: 0, lower: 0, ride: 0, sick: 0 }), { n: c.n, lower: c.lower, ride: c.say.ride, sick: c.say.sick });
  }
  return { ...f, all: { gap: { ...gap, weeks: list.length, from: list[0].week, to: list.at(-1)!.week }, cars, answers: d.ev.answers + d.family.answers, lower: d.ev.lower + d.family.lower, from: d.from, to: d.to } };
}
async function latest(): Promise<Facts> {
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
/** 저장한 주와 방금 API로 받은 주를 더한 시승 답변. 화면의 "시승하라는 답 N개"는 모두 여기서 계산한다 */
export function driveAll(f: Facts) {
  const list = WEEKS.filter((w) => w.week !== f.week).map((w) => ({ week: w.week, d: driveWeek(w) })).concat({ week: f.week, d: f.drive }).flatMap(({ week, d }) => (d ? [{ week, d }] : []));
  return { weeks: list.length, from: list[0].week, to: list.at(-1)!.week, ev: addDrive(list.map((x) => x.d.ev)), family: addDrive(list.map((x) => x.d.family)) };
}
export type DriveAll = ReturnType<typeof driveAll>;
