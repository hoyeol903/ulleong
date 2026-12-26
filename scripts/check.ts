/** 화면에 쓴 숫자를 원문과 대조할 때 쓴다. data/raw가 있어야 한다 */
import fs from "node:fs";
import { SICK } from "../lib/genrank.ts";
const raw = new URL("../data/raw/", import.meta.url);
const all = fs.readdirSync(raw).flatMap((f) => (JSON.parse(fs.readFileSync(new URL(f, raw), "utf8")) as { model: string; text: string }[]).map((a) => ({ ...a, f })));
const show = (name: string, rx: RegExp) => {
  const hit = all.filter((a) => rx.test(a.text)); console.log(`\n${name}: 답변 ${all.length}개 중 ${hit.length}개`);
  for (const a of hit) for (const m of a.text.matchAll(new RegExp(rx, rx.flags + "g"))) console.log("-", a.f.slice(0, -5), a.model, "|", a.text.slice(Math.max(0, m.index - 60), m.index + 90).replace(/\s+/g, " "));
};
show("멀미", SICK);
show("회생제동", /회생\s*제동|원\s*페달|아이\s*페달|i-?PEDAL/i);
