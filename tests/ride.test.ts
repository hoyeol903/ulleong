import test from "node:test";
import assert from "node:assert/strict";
import { causes, compare, perTen, results, toRun, type Mark, type Run } from "../lib/ride.ts";
import { LONG, Practice } from "../lib/practice.ts";
import { feelLink, readFeel } from "../lib/feel.ts";
import { addDrive, driveOf, gapOf, driveWeek, factsOf, nextCars, tally, total } from "../lib/genrank.ts";
import checked from "../data/checked.json" with { type: "json" };
import { carNamed } from "../lib/cars.ts";
import { ics } from "../lib/day.ts";
import { ev, family } from "../lib/testdrive.ts";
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
  const t = tally(["기아 EV3와 EV30, 모델 Y, 주행거리", "EV 5, 아이오닉 6, 뒷좌석, 멀미"]);
  assert.deepEqual(Object.fromEntries(Object.entries(t.cars).map(([k, c]) => [k, c.n])), { ev3: 1, ev5: 1, ioniq6: 1, "model-y": 1 });
  assert.equal(t.say.sick, 1); assert.equal(t.cars.ev3.say.sick, 0); assert.equal(t.cars.ev5.say.back, 1); assert.deepEqual(t.cars.ev3.with, { "model-y": 1 });
  assert.equal(carNamed("기아 EV3 롱레인지")?.id, "ev3"); assert.equal(carNamed("쏘렌토"), undefined);
});
test("저장한 데이터는 9주 이상이고 주마다 질문 7개가 있다", () => {
  assert.ok(weeks.length >= 9); assert.equal(new Set(weeks.map((w) => w.week)).size, weeks.length);
  for (const w of weeks) { assert.equal(Object.keys(w.q).length, 7); assert.ok(total(w as never, "answers") > 20); }
});
test("질문 7개를 합치고, 다음에 타볼 차에서 이미 잰 차를 뺀다", () => {
  const f = factsOf({ week: "2026-12-20", q: { a: tally(["EV3, EV4, 멀미", "EV3, EV4"]), b: tally(["EV3, EV5"]) } });
  assert.equal(f.n, 3); assert.equal(f.cars.ev3.n, 3); assert.equal(f.cars.ev3.say.sick, 1); assert.deepEqual(f.asks.b.cars, [["ev3", 1], ["ev5", 1]]);
  assert.deepEqual(nextCars(f, "ev3", []), [["ev4", 2], ["ev5", 1]]); assert.deepEqual(nextCars(f, "ev3", ["ev4"]), [["ev5", 1]]); assert.equal(nextCars(f, undefined, [])[0][0], "ev3");
});
test("3분이 안 되는 기록은 차끼리 비교하지 않는다", () => { assert.equal(perTen(run(3, 60)), null); assert.equal(perTen(run(3, 300)), 6); });
test("화면에 고정한 숫자는 저장한 주를 더한 값과 같다", () => {
  const w = weeks.filter((x) => x.week >= checked.from && x.week <= checked.to);
  for (const k of ["answers", "range", "sick", "back"] as const) assert.equal(w.reduce((n, x) => n + total(x as never, k), 0), k === "answers" ? checked.answers : checked.say[k]);
});
test("새 답변을 못 받으면 저장해둔 주와 이유를 준다", async (t) => {
  const { current, LAST } = await import("../lib/week.ts"), was = process.env.GENRANK_API_KEY; process.env.GENRANK_API_KEY = "test"; t.mock.method(console, "error", () => {});
  const runs = { runs: [{ week_start: "2099-01-04", status: "completed" }] }, json = (v: unknown) => new Response(JSON.stringify(v));
  const cases: [string, (url: string) => Promise<Response>][] = [
    ["slow", async () => { throw new DOMException("늦음", "TimeoutError"); }], ["limit", async () => new Response("", { status: 429 })],
    ["empty", async (u) => json(u.includes("/runs") ? runs : { responses: [] })], ["fail", async () => new Response("", { status: 500 })],
  ];
  for (const [stale, reply] of cases) { t.mock.method(globalThis, "fetch", reply as never); const f = await current(); assert.equal(f.stale, stale); assert.equal(f.week, LAST.week); assert.ok(f.n > 20); }
  if (was === undefined) delete process.env.GENRANK_API_KEY; else process.env.GENRANK_API_KEY = was;
});
test("멀미를 말한 답변 문장은 센 개수만큼 있다", () => { assert.equal(checked.told.length, checked.say.sick); assert.ok(checked.told.every((t) => /멀미/.test(t.text[1]) && (t.car || t.drive))); assert.ok(checked.space <= checked.say.back); });
test("시승 날은 하루 일정이고 해를 넘겨도 맞다", () => { const f = ics("EV3", "2026-12-31", "https://x.test"); assert.match(f, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\n/); assert.ok(f.endsWith("END:VCALENDAR\r\n")); });
test("시승을 권한 답변 60개는 겹치지 않고, 뒷자리를 말한 답에는 문장이 있다", () => {
  assert.deepEqual([ev.all.length, ev.sit.length, ev.space.length, family.all.length, family.sit.length, family.space.length], [43, 2, 4, 17, 7, 2]);
  for (const a of [...ev.all, ...family.all]) { if (a.seat) assert.ok(a.text); else if (a.text) assert.match(a.text, /뒷좌석/); assert.ok(a.week >= checked.from && a.week <= checked.to); }
});
test("울렁인 순간은 링크로 갔다가 그대로 돌아온다", () => {
  const link = feelLink("기아 EV3 & 롱레인지", drive(false, [5.8, 10.6, 12.3]))!, f = readFeel(link.split("#")[1])!;
  assert.ok(link.startsWith("/feel#") && link.length < 600, String(link.length)); assert.equal(f.car, "기아 EV3 & 롱레인지"); assert.deepEqual([f.total, f.hits, f.top], [3, 2, "brake"]);
  assert.deepEqual(f.moments.map((m) => m.kind), ["brake", "brake", "bump"]); assert.ok(Math.min(...f.moments[0].force) < -1.5); assert.ok(Math.max(...f.moments[2].force.map(Math.abs)) > 2);
  assert.equal(feelLink("EV3", run(2)), undefined); // 옛 기록
});
test("망가진 링크는 읽지 않는다", () => {
  const ok = feelLink("EV3", drive(false, [5.8]))!.split("#")[1];
  for (const bad of ["", "car=EV3", ok.slice(0, -5), ok.replace("n=1", "n=0"), ok.replace("top=b", "top=x"), ok.replace(/&r=./, "&r=!"), ok + ".b"]) assert.equal(readFeel(bad), undefined, bad);
});
test("시승을 권한 답은 문장마다 무엇을 보라고 했는지 센다", () => {
  const d = driveOf(["시승할 때 뒷좌석에 앉아보세요.", "가격을 보고 꼭 시승해 보세요. 뒷좌석은 넓어요.", "시승기 모음. 2열", "주행거리"]);
  assert.deepEqual([d.answers, d.n, d.dry, d.look.back, d.look.price], [4, 2, 1, 1, 1]);
});
test("자동으로 센 시승 답변은 직접 읽은 9주 결과와 같다", async () => {
  const { driveAll, WEEKS } = await import("../lib/week.ts"), last = WEEKS.find((w) => w.week === checked.to)!;
  const list = WEEKS.filter((w) => w.week >= checked.from && w.week <= checked.to).map((w) => driveWeek(w)!), sum = (k: "ev" | "family") => addDrive(list.map((d) => d[k]));
  assert.deepEqual([sum("ev").n, sum("ev").look.back, sum("family").n, sum("family").look.back], [ev.all.length, ev.said.length, family.all.length, family.said.length]);
  assert.equal(ev.said.length, 3);
  const all = driveAll(factsOf(last)); assert.ok(all.ev.n >= 43 && all.weeks >= 9 && all.from === checked.from);
});
test("방법마다 그대로 달린 것과 비교해 가장 많이 준 방법을 고른다", () => {
  const w = (n: number, way?: "as" | "change" | "sound", s = 600) => ({ ...run(n, s), way });
  const r = results([w(6, "as"), w(4, "sound"), w(2, "change")]); assert.equal(r.best.way, "change"); assert.equal(r.best.info.name, "회생제동"); assert.deepEqual(r.left, []);
  assert.equal(results([w(6), w(2)]).best.way, "change"); assert.deepEqual(results([w(6), w(2)]).left, ["sound"]); // 옛 기록
  assert.equal(results([w(6, "as"), w(5, "sound")]).best, undefined);
  const twice = results([w(6, "as"), w(2, "sound"), w(4, "sound")]); assert.equal(twice.best.y, 3); assert.equal(twice.best.times, 2);
  assert.equal(results([w(6, "as", 60), w(1, "sound", 20)]).best, undefined); // 잰 시간이 너무 다르다
});
test("회생제동을 낮추라는 문장만 센다", () => {
  assert.equal(driveOf(["회생제동을 한 단계 낮춰보세요.", "회생제동 때문에 멀미가 나요. 가격을 낮추세요.", "원페달이 편리해요", "오른쪽 패들을 당겨보세요."]).lower, 2);
  assert.equal(weeks.filter((w) => w.week <= checked.to).reduce((n, w) => { const d = driveWeek(w as never)!; return n + d.ev.lower + d.family.lower; }, 0), checked.lower);
});
test("설명서를 확인한 차가 나온 답에서만 낮추는 법을 센다", async () => {
  assert.deepEqual(gapOf(["EV3를 추천해요. 회생제동을 낮춰보세요.", "가족이 타기 좋은 EV9", "모델 Y는 패밀리카예요. 멀미는 시승하며 보세요.", "쏘렌토"]), { n: 2, lower: 1, family: 2, sick: 1 });
  const { current } = await import("../lib/week.ts"), all = (await current()).all!, old = weeks.filter((w) => w.week <= checked.to).map((w) => factsOf(w as never).gap!);
  assert.deepEqual((["n", "lower", "family", "sick"] as const).map((k) => old.reduce((n, g) => n + g[k], 0)), [327, 0, 371, 5]); // 원문에서 따로 센 값
  assert.ok(all.gap.n >= 327 && all.cars.ev3.n >= 200 && all.cars.ev3.n <= all.gap.n && all.gap.from === checked.from);
});
