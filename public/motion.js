// 휴대폰 움직임에서 차의 감속, 가속, 커브, 방지턱을 찾는다.
// 화면이 위, 휴대폰 윗부분이 차 앞쪽을 보게 놓았다고 본다. 단위는 m/s², 초.
// ponytail: 기준값은 책상에서 정한 것. 실제 주행 기록으로 다시 맞춘다
export const SET = { smooth: 0.35, on: 0.6, off: 0.3, min: 0.5, bump: 2.5, tap: 0.4, back: 4 };
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const less = (a, b, k = 1) => a.map((v, i) => v - b[i]*k);
const unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v/n); };

export class Motion {
  samples = []; events = []; long = 0; side = 0; tilt = 90;
  #last = null; #sign = 0; #grav = null; #open = {}; #tap = -9; #kept = -1;

  /** a: 중력을 뺀 가속도(없으면 null), g: 중력을 포함한 가속도 */
  feed(t, a, g) {
    // 아이폰과 안드로이드는 부호가 반대다. 화면이 위라는 약속으로 맞춘다
    if (!this.#sign) this.#sign = g[2] < 0 ? -1 : 1;
    g = g.map(v => v*this.#sign); a = a?.map(v => v*this.#sign);
    const dt = this.#last === null ? 0 : Math.min(.2, Math.max(0, t - this.#last)); this.#last = t;
    if (a) this.#grav = less(g, a);
    else { this.#grav = this.#grav ? this.#grav.map((v, i) => v + (g[i]-v)*(1-Math.exp(-dt/8))) : g; a = less(g, this.#grav); }
    const up = unit(this.#grav), ahead = unit(less([0,1,0], up, up[1])), right = cross(ahead, up);
    this.tilt = Math.acos(Math.min(1, Math.max(-1, up[2])))*180/Math.PI;
    const k = 1 - Math.exp(-dt/SET.smooth), jolt = dot(a, up);
    this.long += (dot(a, ahead)-this.long)*k; this.side += (dot(a, right)-this.side)*k;
    this.#watch("long", t, this.long, this.long < 0 ? "brake" : "go");
    this.#watch("side", t, this.side, "curve");
    if (Math.abs(jolt) > SET.bump && t - this.#tap > SET.tap) {
      const was = this.events.findLast(e => e.kind === "bump");
      if (was && t - was.end < .8) { was.end = t; was.peak = Math.max(was.peak, Math.abs(jolt)); }
      else this.events.push({ kind: "bump", start: t, end: t, peak: Math.abs(jolt) });
    }
    if (t - this.#kept >= .1) { this.#kept = t; this.samples.push([t, this.long, this.side, jolt].map(v => +v.toFixed(2))); }
  }
  #watch(axis, t, v, kind) {
    const e = this.#open[axis], size = Math.abs(v);
    if (e && (size < SET.off || e.kind !== kind)) { if (e.end - e.start < SET.min) this.events.splice(this.events.indexOf(e), 1); this.#open[axis] = null; }
    else if (e) { e.end = t; e.peak = Math.max(e.peak, size); }
    else if (size > SET.on) this.events.push(this.#open[axis] = { kind, start: t, end: t, peak: size });
  }
  /** 누를 때 휴대폰이 눌리는 충격을 방지턱으로 세지 않는다 */
  tapped(t) { this.#tap = t; this.events = this.events.filter(e => e.kind !== "bump" || e.start < t - .15); }
  /** 누르기 전 몇 초 안에서 세고 가까운 움직임 */
  before(t, kinds = ["brake", "go", "curve", "bump"]) {
    const near = e => e.peak/(e.kind === "bump" ? 2.5 : 1)*Math.exp(-Math.max(0, t-e.end)/2);
    return this.events.filter(e => kinds.includes(e.kind) && e.end - e.start >= (e.kind === "bump" ? 0 : SET.min) && e.start < t && e.end > t - SET.back).sort((a, b) => near(b)-near(a))[0]?.kind;
  }
}

/** 위치 신호의 속도 변화와 센서가 얼마나 같이 움직이는지. 속도는 늦게 오므로 0~3초를 밀어 본다 */
export function agree(samples, speeds) {
  const pairs = lag => speeds.slice(1).flatMap(([t, v], i) => {
    const [t0, v0] = speeds[i], some = samples.filter(s => s[0] > t0-lag && s[0] <= t-lag);
    return t-t0 > .5 && t-t0 < 3 && some.length > 3 ? [[(v-v0)/(t-t0), some.reduce((n, s) => n+s[1], 0)/some.length]] : [];
  });
  return [0, 1, 2, 3].map(lag => {
    const p = pairs(lag); if (p.length < 20) return null;
    const m = [0, 1].map(i => p.reduce((n, x) => n+x[i], 0)/p.length), c = (i, j) => p.reduce((n, x) => n+(x[i]-m[i])*(x[j]-m[j]), 0);
    return c(0,1)/Math.sqrt(c(0,0)*c(1,1) || 1);
  }).filter(v => v !== null).sort((a, b) => b-a)[0] ?? null;
}
