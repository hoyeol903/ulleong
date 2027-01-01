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
export type CarTally = { n: number; say: Say; with: Record<string, number>; /** 그중 회생제동 낮추는 법을 알려준 답 */ lower: number };
/** 답변과 제조사 설명서를 맞댄 것. n: 설명서에서 낮추는 법을 확인한 차가 나온 답, lower: 그중 그 방법을 알려준 답, family: 가족이 탈 차를 말한 답, sick: 그중 멀미를 말한 답 */
export type Gap = { n: number; lower: number; family: number; sick: number };
/** 시승을 권한 문장에 함께 나온 말. 차의 어느 자리에서 확인하는 것인지에 맞춰 그림에 놓는다 */
export const LOOK = {
  view: /시야|주차(?!장)|골목/, wheel: /조작|터치|버튼|소프트웨어|(주행|운전)\s*감각/, ride: /승차감/, regen: /회생\s*제동|멀미/, cargo: /트렁크|짐/,
  back: /(뒷자리|뒷좌석|후석|[23]열)/, charge: /충전/, price: /가격|보조금|예산/, range: /주행\s*거리|전비/,
};
export type Look = keyof typeof LOOK;
/** n: 시승을 권한 답, look: 그 문장에 함께 나온 말, dry: 타지 않아도 아는 가격·충전·주행거리를 하나라도 말한 답 */
export type Drive = { answers: number; n: number; dry: number; /** 회생제동을 낮춰보라는 답 */ lower: number; look: Record<Look, number> };
export type Tally = { answers: number; say: Say; cars: Record<string, CarTally>; drive?: Drive; gap?: Gap };
export type Week = { week: string; q: Record<string, Tally> };
type Answer = { status?: string; response_text?: string | null };

/** API로 받은 답변에서 시승을 권한 답을 센다. 시승기, 시승 후기, 시승 예약은 뺀다.
 *  9주 답변을 읽고 나눈 표(data/testdrive.json)와 견주면 시승을 권한 답 수는 43개와 17개로 같다. 뒷자리는 말이 나오기만 해도 세므로 전기차가 3개로, 앉아보라고 한 2개보다 하나 많다 */
const GO = /시승(?!기|·|\s*(후기|기록|차량|신청|예약))/;
/** 멀미를 줄이는 방법인 "회생제동 낮추기"를 알려준 문장. 낮추는 손잡이인 패들을 당기라는 말도 센다. 9주 답변에서 회생제동을 말한 문장 8개를 읽었고, 낮추라는 말과 "패들"이란 낱말은 없었다 */
const LOWER = (t: string) => t.split(/\n|(?<=[.!?])\s/).some((s) => /회생\s*제동|원\s*페달|아이\s*페달|패들/.test(s) && /낮추|낮춰|낮출|약하게|줄이|줄여|끄|해제|당기|당겨/.test(s));
export const NO_GAP: Gap = { n: 0, lower: 0, family: 0, sick: 0 };
const MANUAL = CARS.filter((c) => c.manual), FAMILY_SAID = /가족|패밀리/;
export function gapOf(texts: string[]): Gap {
  const mine = texts.filter((t) => MANUAL.some((c) => c.find.test(t))), family = texts.filter((t) => FAMILY_SAID.test(t));
  return { n: mine.length, lower: mine.filter(LOWER).length, family: family.length, sick: family.filter((t) => SICK.test(t)).length };
}
export function driveOf(texts: string[]): Drive {
  const lines = texts.map((t) => t.replace(/https?:[^)\s]+/g, "").split(/\n|(?<=[.!?])\s|(?<=[.!?]\*\*)\s/).filter((s) => GO.test(s))).filter((l) => l.length);
  const has = (l: string[], k: Look) => l.some((s) => LOOK[k].test(s)), keys = Object.keys(LOOK) as Look[];
  return { answers: texts.length, lower: texts.filter(LOWER).length, n: lines.length, dry: lines.filter((l) => has(l, "price") || has(l, "charge") || has(l, "range")).length, look: Object.fromEntries(keys.map((k) => [k, lines.filter((l) => has(l, k)).length])) as Record<Look, number> };
}
export const addDrive = (list: Drive[]): Drive => list.reduce((a, b) => ({ answers: a.answers + b.answers, lower: a.lower + b.lower, n: a.n + b.n, dry: a.dry + b.dry, look: Object.fromEntries((Object.keys(LOOK) as Look[]).map((k) => [k, a.look[k] + b.look[k]])) as Record<Look, number> }), driveOf([]));
/** 한 주의 답변을 전기차 질문 6개와 가족용 SUV 질문으로 나눠 더한다. 옛 규칙으로 저장한 주면 undefined */
export const FAMILY = "suvs-families-ko";
export function driveWeek(w: Week): { ev: Drive; family: Drive } | undefined {
  const q = Object.entries(w.q); if (!q.length || q.some(([, t]) => t.drive?.lower == null)) return;
  return { ev: addDrive(q.filter(([s]) => s !== FAMILY).map(([, t]) => t.drive!)), family: addDrive(q.filter(([s]) => s === FAMILY).map(([, t]) => t.drive!)) };
}
export function tally(texts: string[]): Tally {
  const say = (list: string[]) => Object.fromEntries(Object.entries(TOPICS).map(([k, t]) => [k, list.filter((x) => t.find.test(x)).length])) as Say;
  const cars: Tally["cars"] = {};
  for (const c of CARS) {
    const mine = texts.filter((t) => c.find.test(t)); if (!mine.length) continue;
    const others = CARS.filter((o) => o !== c).map((o) => [o.id, mine.filter((t) => o.find.test(t)).length] as const).filter(([, n]) => n);
    cars[c.id] = { n: mine.length, say: say(mine), with: Object.fromEntries(others), lower: mine.filter(LOWER).length };
  }
  return { answers: texts.length, say: say(texts), cars, drive: driveOf(texts), gap: gapOf(texts) };
}
export const total = (w: Week, key: "answers" | Topic) => Object.values(w.q).reduce((n, q) => n + (key === "answers" ? q.answers : q.say[key]), 0);

/** 화면에 넘기는 한 주의 집계. 질문 7개를 합친 것과 질문마다 나온 차 */
export type Facts = { week: string; stale: Stale; n: number; say: Say; cars: Record<string, CarTally>; asks: Record<string, { answers: number; cars: [string, number][] }>; /** 이번 주에 시승을 권한 답 */ drive?: { ev: Drive; family: Drive }; /** 옛 규칙으로 저장한 주면 없다 */ gap?: Gap; /** 저장한 주까지 모두 더한 것 */ all?: { answers: number; lower: number; from: string; to: string; gap: Gap & { weeks: number; from: string; to: string }; cars: Record<string, Count> } };
/** 차 하나를 모든 주에서 더한 것. ride: 승차감을 말한 답 */
export type Count = { n: number; lower: number; ride: number; sick: number };
export type Stale = "" | "slow" | "limit" | "empty" | "fail";
export const add = <T extends Record<string, number>>(a: T, b: T) => { for (const k in b) a[k] = ((a[k] ?? 0) + b[k]) as T[typeof k]; };
export function factsOf(w: Week, stale: Stale = ""): Facts {
  const f: Facts = { week: w.week, stale, n: 0, say: {} as Say, cars: {}, asks: {}};
  for (const [slug, t] of Object.entries(w.q)) {
    f.n += t.answers; add(f.say, t.say);
    f.asks[slug] = { answers: t.answers, cars: Object.entries(t.cars).map(([id, c]): [string, number] => [id, c.n]).sort((a, b) => b[1] - a[1]) };
    for (const [id, c] of Object.entries(t.cars)) { const to = (f.cars[id] ??= { n: 0, say: {} as Say, with: {}, lower: 0 }); to.n += c.n; to.lower += c.lower; add(to.say, c.say); add(to.with, c.with); }
  }
  f.drive = driveWeek(w);
  const gaps = Object.values(w.q).map((t) => t.gap);
  if (gaps.every((g) => !!g)) { f.gap = { ...NO_GAP }; for (const g of gaps) add(f.gap, g); }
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
