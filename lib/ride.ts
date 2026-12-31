import { clipsOf } from "./feel.ts";
/** 울렁 횟수를 세고 두 주행을 비교한다 */
export type Kind = "brake" | "go" | "curve" | "bump";
export type Mark = { t: number; before: Kind | null };
export type Run = { seconds: number; marks: Mark[]; line: [number, number][]; brakes: number; peak: number; /** 다시 느껴보기용. 옛 기록에는 없다 */ clips?: string[]; /** 무엇을 바꾸고 달렸나. 옛 기록에는 없다 */ way?: Way };
/** as 그대로, change 차나 운전을 바꿔서(CHANGE), sound 출발 전에 소리를 듣고 */
export type Way = "as" | "change" | "sound";
export type Trip = { id: string; car: string; at: string; practice?: boolean; runs: Run[] };
type Motionish = { samples: number[][]; events: { kind: string; start: number; end: number; peak: number }[] };

export const NAME: Record<Kind, string> = { brake: "감속한 뒤", go: "가속한 뒤", curve: "커브를 돈 뒤", bump: "방지턱을 넘은 뒤" };

export function toRun(m: Motionish, marks: Mark[], seconds: number): Run {
  const brakes = m.events.filter((e) => e.kind === "brake" && e.end - e.start >= 0.5);
  const step = Math.max(1, Math.ceil(m.samples.length / 600)); // 그림에 쓸 만큼만 남긴다
  return {
    seconds, marks, brakes: brakes.length, clips: clipsOf(m.samples, marks),
    peak: brakes.length ? +(brakes.reduce((n, e) => n + e.peak, 0) / brakes.length).toFixed(2) : 0,
    line: m.samples.filter((_, i) => i % step === 0).map((s) => [s[0], s[1]]),
  };
}
/** 울렁이기 직전 움직임을 많은 순서로 */
export function causes(run: Run) {
  const n = new Map<Kind, number>();
  for (const m of run.marks) if (m.before) n.set(m.before, (n.get(m.before) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}
/** 잰 시간이 많이 다르면 10분에 몇 번인지로 비교한다. 3분도 안 되는 기록은 늘려 계산하지 않는다. 한 번 차이는 비슷하다고 본다 */
export function compare(a: Run, b: Run) {
  const long = Math.max(a.seconds, b.seconds), short = Math.max(1, Math.min(a.seconds, b.seconds)), apart = long / short > 1.25, perTen = apart && short >= 180;
  const count = (r: Run) => (perTen ? +((r.marks.length / Math.max(1, r.seconds)) * 600).toFixed(1) : r.marks.length);
  const [x, y] = [count(a), count(b)];
  /** 감속이 얼마나 약해졌나(%). 두 주행 모두 감속이 있어야 안다 */
  const softer = a.peak && b.peak ? Math.round((1 - b.peak / a.peak) * 100) : null;
  return { perTen, x, y, result: apart && !perTen ? ("apart" as const) : x - y >= 2 ? ("less" as const) : y - x >= 2 ? ("more" as const) : ("same" as const), softer };
}
/** 여러 차를 나란히 볼 때 쓰는 값. 설정을 바꾸기 전 첫 주행만, 3분 넘게 잰 것만 10분 기준으로 */
export const perTen = (r: Run) => (r.seconds >= 180 ? +((r.marks.length / r.seconds) * 600).toFixed(1) : null);
/** 가장 많았던 움직임에 맞춰 바꿀 것 */
export type Change = { go: string; name: string; ask: string };
export const CHANGE: Record<Kind | "none", Change> = {
  brake: { go: "회생제동 낮추고 다시 달리기", name: "회생제동", ask: "회생제동을\n한 단계 낮춰주세요" },
  go: { go: "천천히 출발하며 다시 달리기", name: "천천히 출발", ask: "조금만 천천히\n출발해주세요" },
  curve: { go: "커브를 천천히 돌며 다시 달리기", name: "커브 천천히", ask: "커브는 조금만\n천천히 돌아주세요" },
  bump: { go: "방지턱을 천천히 넘으며 다시 달리기", name: "방지턱 천천히", ask: "방지턱은 조금만\n천천히 넘어주세요" },
  none: { go: "같은 길 한 번 더 달리기", name: "두 번째", ask: "잠깐 쉬었다\n가주세요" },
};
/** 출발 전에 듣는 소리의 높이(Hz)와 길이(초) */
export const HZ = 100, SOUND_SEC = 60;
export const SOUND: Change = { go: "소리 1분 듣고 다시 달리기", name: "소리 1분", ask: "출발 전에 소리 들을\n1분만 기다려주세요" };

export const wayOf = (r: Run, i: number): Way => r.way ?? (i ? "change" : "as");
export const topOf = (run: Run): Kind | "none" => causes(run)[0]?.[0] ?? "none";
/** 같은 방법으로 여러 번 달렸으면 한 주행처럼 더한다. 비교는 10분 기준으로 된다 */
function together(runs: Run[]): Run {
  if (runs.length === 1) return runs[0];
  const hit = runs.filter((r) => r.peak);
  return { ...runs[0], seconds: runs.reduce((n, r) => n + r.seconds, 0), marks: runs.flatMap((r) => r.marks), peak: hit.length ? hit.reduce((n, r) => n + r.peak, 0) / hit.length : 0 };
}
/** 그대로 달린 것과 견줘 방법마다 어땠는지. best는 두 번 넘게 줄어든 방법 가운데 가장 많이 준 것 */
export function results(runs: Run[]) {
  const by = (w: Way) => runs.filter((r, i) => wayOf(r, i) === w), as = together(by("as")), change = CHANGE[topOf(as)];
  const tried = (["change", "sound"] as const).filter((w) => by(w).length).map((way) => { const run = together(by(way)); return { way, info: way === "sound" ? SOUND : change, times: by(way).length, run, ...compare(as, run) }; });
  const best = tried.filter((t) => t.result === "less").sort((a, b) => a.y / a.x - b.y / b.x)[0];
  return { as, change, tried, best, left: (["change", "sound"] as const).filter((w) => !by(w).length) };
}
