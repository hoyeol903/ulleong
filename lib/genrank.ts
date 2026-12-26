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

export type Tally = { answers: number; sick: number; cars: Record<string, number> };
export type Week = { week: string; q: Record<string, Tally> };
type Answer = { status?: string; response_text?: string | null };

export function tally(texts: string[]): Tally {
  const cars: Record<string, number> = {};
  for (const c of CARS) { const n = texts.filter((t) => c.find.test(t)).length; if (n) cars[c.id] = n; }
  return { answers: texts.length, sick: texts.filter((t) => SICK.test(t)).length, cars };
}
export const total = (w: Week, key: "answers" | "sick") => Object.values(w.q).reduce((n, q) => n + q[key], 0);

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
