/** 울렁 횟수를 세고 두 주행을 비교한다 */
export type Kind = "brake" | "go" | "curve" | "bump";
export type Mark = { t: number; before: Kind | null };
export type Run = { seconds: number; marks: Mark[]; line: [number, number][]; brakes: number; peak: number };
export type Trip = { id: string; car: string; at: string; practice?: boolean; runs: Run[] };
type Motionish = { samples: number[][]; events: { kind: string; start: number; end: number; peak: number }[] };

export const NAME: Record<Kind, string> = { brake: "감속한 뒤", go: "가속한 뒤", curve: "커브를 돈 뒤", bump: "방지턱을 넘은 뒤" };

export function toRun(m: Motionish, marks: Mark[], seconds: number): Run {
  const brakes = m.events.filter((e) => e.kind === "brake" && e.end - e.start >= 0.5);
  const step = Math.max(1, Math.ceil(m.samples.length / 600)); // 그림에 쓸 만큼만 남긴다
  return {
    seconds, marks, brakes: brakes.length,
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
