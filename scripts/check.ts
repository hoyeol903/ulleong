/** 화면에 쓴 숫자를 원문과 대조할 때 쓴다. data/raw가 있어야 한다 */
import fs from "node:fs";
import list from "../data/testdrive.json" with { type: "json" };
import { SICK } from "../lib/genrank.ts";
const raw = new URL("../data/raw/", import.meta.url);
const all = fs.readdirSync(raw).flatMap((f) => (JSON.parse(fs.readFileSync(new URL(f, raw), "utf8")) as { model: string; text: string }[]).map((a) => ({ ...a, f })));
const show = (name: string, rx: RegExp) => {
  const hit = all.filter((a) => rx.test(a.text)); console.log(`\n${name}: 답변 ${all.length}개 중 ${hit.length}개`);
  for (const a of hit) for (const m of a.text.matchAll(new RegExp(rx, rx.flags + "g"))) console.log("-", a.f.slice(0, -5), a.model, "|", a.text.slice(Math.max(0, m.index - 60), m.index + 90).replace(/\s+/g, " "));
};
show("멀미", SICK);
show("회생제동", /회생\s*제동|원\s*페달|아이\s*페달|i-?PEDAL/i);
/** 뒷자리 넓이나 공간. 낱말이 가까이 붙은 답을 찾고, 읽어보니 접은 뒤의 짐칸 이야기뿐이던 2개는 뺀다(checked.json의 space) */
const near = /(뒷자리|뒷좌석|2열).{0,14}(넓|공간|레그룸|거주성|헤드룸|넉넉|좁|협소)|(넓|넉넉|광활|여유로운|큰)[^.|]{0,10}(뒷자리|뒷좌석|2열)/;
const cargo = /(뒷좌석을 접으면|2열을 접었을 때)/;
const room = all.filter((a) => [...a.text.matchAll(new RegExp(near, "g"))].some((m) => !cargo.test(a.text.slice(Math.max(0, m.index - 1), m.index + 12))));
console.log(`\n뒷자리 공간: ${room.length}개`);
/** 시승을 권한 답(data/testdrive.json). 옮긴 문장이 원문에 그대로 있는지, 시승이란 낱말이 나온 답이 66개인지 본다 */
const flat = (s: string) => s.replace(/\*\*/g, "").replace(/\s+/g, " "), drive = all.filter((a) => /시승/.test(a.text));
const lost = list.filter((l) => l.text && !drive.some((a) => a.f === `${l.week}_${l.slug}.json` && flat(a.text).includes(l.text!)));
console.log(`\n시승: 답변 ${drive.length}개 중 권한 답 ${list.length}개, 원문에 없는 문장 ${lost.length}개`);
