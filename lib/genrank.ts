import { CARS } from "./cars.ts";
/** GenRank.com API v2를 서버에서 부른다. 키는 서버 환경 변수에만 있고 화면으로 나가지 않는다 */
const BASE = process.env.GENRANK_BASE ?? "https://www.genrank.com/api/v2";

export const QUESTIONS: Record<string, string> = {
  "vehicles-ev-best-general": "요즘 살 만한 전기차",
  "vehicles-ev-best-general-2": "전기 SUV",
  "vehicles-ev-best-general-3": "수입 전기차",
  "vehicles-ev-best-general-4": "도심용 소형 전기차",
  "electric-cars-offer-value-money-ko": "가성비 좋은 전기차",
  "electric-cars-long-distance-driving-ko": "장거리용 전기차",
  "suvs-families-ko": "가족용 SUV",
};
export const questionUrl = (slug: string) => `https://www.genrank.com/ko-kr/q/${slug}`;
export const SICK = /멀미|울렁|어지러|어지럼|메스꺼|구토/;

/** 답변에 이 말이 들어 있는지 본다. 순서대로 화면에 나온다 */
export const TOPICS = {
  price: { name: "가격", find: /가격|만\s*원|보조금/ },
  range: { name: "주행거리", find: /주행\s*가능\s*거리|주행\s*거리/ },
  charge: { name: "충전", find: /충전/ },
  ride: { name: "승차감", find: /승차감/ },
  back: { name: "뒷자리", find: /뒷자리|뒷좌석|2열/ },
  sick: { name: "멀미", find: SICK },
};
export type Topic = keyof typeof TOPICS;
export type Say = Record<Topic, number>;
/** 답변 n개에 들어 있던 말(say)과, 같은 답변에 함께 나온 차(with) */
export type CarTally = { n: number; say: Say; with: Record<string, number> };
/** drive: 시승을 말한 답 수와, 같은 문장에서 뒷자리도 말한 답 수. 12월 27일보다 먼저 저장한 앱의 주에는 없을 수 있다 */
export type Drive = { n: number; back: number };
export type Tally = { answers: number; say: Say; cars: Record<string, CarTally>; drive?: Drive };
export type Week = { week: string; q: Record<string, Tally> };
type Answer = { status?: string; response_text?: string | null };

/** 시승을 말한 답을 문장마다 본다. 시승기, 시승 후기, 시승 예약은 뺀다.
 *  손으로 읽은 9주(전기차 43개 중 2개)와 견주면 44개 중 3개로, 하나씩 많이 센다 */
const GO = /시승(?!기|\s*(후기|기록|차량|신청|예약))/, REAR = /뒷자리|뒷좌석|후석|[23]열/;
export function driveOf(texts: string[]): Drive {
  const lines = texts.map((t) => t.replace(/https?:[^)\s]+/g, "").split(/\n|(?<=[.!?])\s/).filter((s) => GO.test(s))).filter((l) => l.length);
  return { n: lines.length, back: lines.filter((l) => l.some((s) => REAR.test(s))).length };
}
export function tally(texts: string[]): Tally {
  const say = (list: string[]) => Object.fromEntries(Object.entries(TOPICS).map(([k, t]) => [k, list.filter((x) => t.find.test(x)).length])) as Say;
  const cars: Tally["cars"] = {};
  for (const c of CARS) {
    const mine = texts.filter((t) => c.find.test(t)); if (!mine.length) continue;
    const others = CARS.filter((o) => o !== c).map((o) => [o.id, mine.filter((t) => o.find.test(t)).length] as const).filter(([, n]) => n);
    cars[c.id] = { n: mine.length, say: say(mine), with: Object.fromEntries(others) };
  }
  return { answers: texts.length, say: say(texts), cars, drive: driveOf(texts) };
}
export const total = (w: Week, key: "answers" | Topic) => Object.values(w.q).reduce((n, q) => n + (key === "answers" ? q.answers : q.say[key]), 0);

/** 화면에 넘기는 한 주의 집계. 질문 7개를 합친 것과 질문마다 나온 차 */
export type Facts = { week: string; stale: Stale; n: number; say: Say; cars: Record<string, CarTally>; asks: Record<string, { answers: number; cars: [string, number][] }>; /** 전기차를 물은 질문 6개 */ drive?: Drive & { answers: number } };
export type Stale = "" | "slow" | "limit" | "empty" | "fail";
const add = (a: Record<string, number>, b: Record<string, number>) => { for (const k in b) a[k] = (a[k] ?? 0) + b[k]; };
export function factsOf(w: Week, stale: Stale = ""): Facts {
  const f: Facts = { week: w.week, stale, n: 0, say: {} as Say, cars: {}, asks: {} };
  for (const [slug, t] of Object.entries(w.q)) {
    f.n += t.answers; add(f.say, t.say);
    f.asks[slug] = { answers: t.answers, cars: Object.entries(t.cars).map(([id, c]): [string, number] => [id, c.n]).sort((a, b) => b[1] - a[1]) };
    for (const [id, c] of Object.entries(t.cars)) { const to = (f.cars[id] ??= { n: 0, say: {} as Say, with: {} }); to.n += c.n; add(to.say, c.say); add(to.with, c.with); }
  }
  const ev = Object.entries(w.q).filter(([s]) => s !== "suvs-families-ko").map(([, t]) => t);
  if (ev.every((t) => t.drive)) f.drive = ev.reduce((d, t) => ({ answers: d.answers + t.answers, n: d.n + t.drive!.n, back: d.back + t.drive!.back }), { answers: 0, n: 0, back: 0 });
  return f;
}
/** 다음에 타볼 차: AI가 같은 답변에서 함께 말한 횟수가 많은 순서. 이미 잰 차는 뺀다 */
export function nextCars(f: Facts, id: string | undefined, tried: string[], count = 2) {
  const from = id && f.cars[id] ? f.cars[id].with : Object.fromEntries(Object.entries(f.cars).map(([k, c]) => [k, c.n]));
  return Object.entries(from).filter(([k]) => k !== id && !tried.includes(k)).sort((a, b) => b[1] - a[1]).slice(0, count);
}

export class GenRankError extends Error {}
async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const key = process.env.GENRANK_API_KEY;
  if (!key) throw new GenRankError("NO_KEY");
  const res = await fetch(`${BASE}${path}?${new URLSearchParams({ language: "ko", ...params })}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 21600 }, // 방문자가 많아도 6시간에 한 번만 부른다
  } as RequestInit);
  if (!res.ok) throw new GenRankError(res.status === 429 ? "LIMIT" : `HTTP_${res.status}`);
  return res.json();
}
/** 끝난 측정 주를 새것부터 */
export async function finishedWeeks(count: number) {
  const { runs } = await get<{ runs: { week_start: string; status: string }[] }>("/runs", { scope: "national", weeks: String(count + 1) });
  return [...new Set(runs.filter((r) => r.status === "completed").map((r) => r.week_start.slice(0, 10)))].sort().reverse().slice(0, count);
}
export async function answers(slug: string, week: string) {
  const d = await get<{ responses: (Answer & { model_id: string })[]; week_start?: string }>(`/questions/${slug}/results`, { week });
  if (d.week_start && d.week_start.slice(0, 10) !== week) throw new GenRankError("OTHER_WEEK");
  const ok = d.responses.filter((r) => (r.status ?? "ok") === "ok" && r.response_text?.trim());
  // 질문 하나라도 비면 숫자가 줄어 보인다. 저장해둔 주를 보여주는 편이 맞다
  if (!ok.length) throw new GenRankError("EMPTY");
  return ok.map((r) => ({ model: r.model_id, text: r.response_text! }));
}
