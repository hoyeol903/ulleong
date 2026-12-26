import test from "node:test";
import assert from "node:assert/strict";
import { causes, compare, toRun, type Mark, type Run } from "../lib/ride.ts";
import { LONG, Practice } from "../lib/practice.ts";
import { tally, total } from "../lib/genrank.ts";
import weeks from "../data/weeks.json" with { type: "json" };

const run = (n: number, seconds = 600, peak = 2): Run => ({ seconds, peak, brakes: 3, line: [], marks: Array.from({ length: n }, (_, i): Mark => ({ t: i, before: "brake" })) });
function drive(soft: boolean, taps: number[]) {
  const p = new Practice(soft), marks: Mark[] = [];
  for (const t of taps) { p.to(t); p.motion.tapped(t); marks.push({ t, before: p.motion.before(t) ?? null }); }
  p.to(LONG); return toRun(p.motion, marks, LONG);
}
test("연습 주행: 직전 움직임을 고르고, 낮춘 뒤 감속이 약해진다", () => {
  const a = drive(false, [5.8, 10.6, 12.3, 15, 19]), b = drive(true, [12.3]);
  assert.deepEqual(causes(a), [["brake", 4], ["bump", 1]]); assert.equal(a.brakes, 4); assert.equal(b.brakes, 4);
  const c = compare(a, b); assert.equal(c.result, "less"); assert.ok(c.softer! > 40 && c.softer! < 70, String(c.softer));
});
test("아무 움직임이 없을 때 누르면 이유를 만들지 않는다", () => assert.deepEqual(causes(drive(false, [0.3])), []));
test("잰 시간이 다르면 10분 기준으로 비교한다", () => {
  assert.deepEqual(compare(run(4, 600), run(3, 300)), { perTen: true, x: 4, y: 6, result: "more", softer: 0 });
  assert.equal(compare(run(4, 600), run(4, 560)).result, "same"); assert.equal(compare(run(1, 0), run(1, 0)).perTen, false);
  assert.equal(compare(run(5, 20), run(1, 12)).result, "apart"); assert.equal(compare(run(3), run(2)).result, "same");
});
test("감속이 없던 주행은 세기를 비교하지 않는다", () => assert.equal(compare(run(1, 600, 0), run(0)).softer, null));
test("차 이름은 비슷한 이름과 섞이지 않는다", () => {
  assert.deepEqual(tally(["기아 EV3와 EV30, 모델 Y", "EV 5, 아이오닉 6, 멀미"]), { answers: 2, sick: 1, cars: { ev3: 1, ev5: 1, ioniq6: 1, "model-y": 1 } });
});
test("저장한 데이터는 9주 이상이고 주마다 질문 7개가 있다", () => {
  assert.ok(weeks.length >= 9); assert.equal(new Set(weeks.map((w) => w.week)).size, weeks.length);
  for (const w of weeks) { assert.equal(Object.keys(w.q).length, 7); assert.ok(total(w as never, "answers") > 20); }
});
