import test from "node:test"; import assert from "node:assert/strict";
import { Motion, agree } from "../public/motion.js";
// 가상 주행: [시작, 길이, 종류, 세기]
export const ROAD = [[2,3,"go",1.3],[8,3,"brake",1.4],[14,3,"curve",1.5],[20,.3,"bump",5],[24,3,"brake",1],[30,3,"go",1]];
function drive({ tilt = 0, flip = 1, fused = true, noise = .15, taps = [], hz = 60 } = {}) {
  const m = new Motion(), c = Math.cos(tilt), s = Math.sin(tilt), speeds = []; let v = 10, seed = 7;
  const rnd = () => (seed = seed*16807 % 2147483647)/2147483647*2-1;
  for (let i = 0; i < 36*hz; i++) {
    const t = i/hz, w = { x: 0, y: 0, z: 0 };
    for (const [at,d,k,a] of ROAD) if (t >= at && t <= at+d) { const f = a*Math.sin((t-at)/d*Math.PI); if (k === "go") w.y += f; if (k === "brake") w.y -= f; if (k === "curve") w.x += f; if (k === "bump") w.z += f; }
    v += w.y/hz; if (i % hz === 0) speeds.push([t+1, v]);
    for (const p of taps) if (Math.abs(t-p) < .04) w.z -= 7;
    const turn = ([x,y,z]) => [x, y*c+z*s, -y*s+z*c].map(n => n*flip); // 윗부분이 들린 휴대폰
    const a = turn([w.x+rnd()*noise, w.y+rnd()*noise, w.z+rnd()*noise]), up = turn([0,0,9.81]);
    if (taps.some(p => Math.abs(t-p) < .5/hz)) m.tapped(t);
    m.feed(t, fused ? a : null, a.map((n, j) => n+up[j]));
  }
  return { m, speeds };
}
const kinds = m => m.events.sort((a,b) => a.start-b.start).map(e => e.kind).join();
const all = "go,brake,curve,bump,brake,go";
test("감속, 가속, 커브, 방지턱을 순서대로 찾는다", () => assert.equal(kinds(drive().m), all));
test("아이폰 부호와 기울어진 휴대폰에서도 같다", () => { for (const tilt of [-.35, .35]) for (const flip of [1, -1]) assert.equal(kinds(drive({ tilt, flip }).m), all); });
test("느린 센서와 중력을 못 빼주는 휴대폰에서도 감속과 가속을 찾는다", () => {
  assert.equal(kinds(drive({ hz: 20 }).m), all);
  const { m } = drive({ fused: false }); for (const [t, k] of [[5.5,"go"],[11.5,"brake"],[27.5,"brake"]]) assert.equal(m.before(t, ["brake","go"]), k);
});
test("버튼을 누른 충격은 방지턱이 아니고, 직전 움직임을 고른다", () => {
  const { m } = drive({ taps: [11.2, 20.8] });
  assert.equal(kinds(m), all); assert.equal(m.before(11.2), "brake"); assert.equal(m.before(20.8), "bump"); assert.equal(m.before(1), undefined);
});
test("서 있으면 아무것도 찾지 않는다", () => { const m = new Motion(); for (let i = 0; i < 600; i++) m.feed(i/60, [.05,-.05,.05], [.05,-.05,9.86]); assert.equal(m.events.length, 0); });
test("속도 변화와 센서가 맞으면 1에 가깝다", () => { const { m, speeds } = drive(); assert.ok(agree(m.samples, speeds) > .9); assert.equal(agree(m.samples, []), null); });
