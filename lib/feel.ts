import { causes, type Kind, type Mark, type Run } from "./ride.ts";
/** 울렁인 순간을 링크 하나에 담는다. 누르기 4초 전부터 1초 뒤까지, 0.1초마다 글자 하나.
 *  주소의 # 뒤에만 넣어서 서버로 가지 않는다. 받은 사람의 휴대폰이 풀어서 다시 움직인다 */
const CODE = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_", KINDS = { brake: "b", go: "g", curve: "c", bump: "u" } as const;
export const BEFORE = 4, CLIP = 50, MOST = 5;
export type Moment = { kind: Kind; force: number[] };
export type Feel = { car: string; practice: boolean; total: number; top: Kind; hits: number; moments: Moment[] };

/** samples는 [시간, 앞뒤, 좌우, 위아래]. 그 움직임이 일어난 방향의 값만 담는다 */
export function clip(samples: number[][], m: Mark): string {
  const axis = m.before === "curve" ? 2 : m.before === "bump" ? 3 : 1; let at = 0;
  return Array.from({ length: CLIP }, (_, i) => {
    const t = m.t - BEFORE + i / 10; while (at < samples.length - 1 && samples[at + 1][0] <= t) at++;
    const v = samples[at] && samples[at][0] <= t + 0.1 ? samples[at][axis] : 0;
    return CODE[Math.max(0, Math.min(63, Math.round(v * 10) + 32))];
  }).join("");
}
export function feelLink(car: string, run: Run, practice = false): string | undefined {
  const [top] = causes(run), clips = run.clips ?? []; if (!top || !clips.length) return;
  return `/feel#${new URLSearchParams({ car, n: String(run.marks.length), top: KINDS[top[0]], hits: String(top[1]), r: clips.join("."), ...(practice && { p: "1" }) })}`;
}
/** 남이 보낸 주소라 믿지 않고 하나씩 확인한다. 틀리면 undefined */
export function readFeel(hash: string): Feel | undefined {
  const q = new URLSearchParams(hash.replace(/^#/, "")), kindOf = (c?: string | null) => (Object.keys(KINDS) as Kind[]).find((k) => KINDS[k] === c);
  const car = (q.get("car") ?? "").trim().slice(0, 30), top = kindOf(q.get("top")), total = Number(q.get("n")), hits = Number(q.get("hits")), list = (q.get("r") ?? "").split(".");
  const moments = list.flatMap((s): Moment[] => { const kind = kindOf(s[0]), body = s.slice(1); return kind && body.length === CLIP && [...body].every((c) => CODE.includes(c)) ? [{ kind, force: [...body].map((c) => (CODE.indexOf(c) - 32) / 10) }] : []; });
  if (!car || !top || list.length > MOST || moments.length !== list.length || !Number.isInteger(total) || !Number.isInteger(hits) || hits < 1 || hits > total || total > 999) return;
  return { car, practice: q.has("p"), total, top, hits, moments };
}
/** 저장할 때 부른다. 직전 움직임을 찾은 것 가운데 앞에서부터 다섯 번 */
export const clipsOf = (samples: number[][], marks: Mark[]) => marks.filter((m) => m.before).slice(0, MOST).map((m) => KINDS[m.before!] + clip(samples, m));
