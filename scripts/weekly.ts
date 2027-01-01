/** 아직 없는 측정 주를 받아 data/weeks.json에 더한다. 하나라도 실패하면 파일은 그대로 둔다 */
import fs from "node:fs";
import { answers, driveWeek, factsOf, finishedWeeks, QUESTIONS, tally, total, type Week } from "../lib/genrank.ts";
const file = new URL("../data/weeks.json", import.meta.url), raw = new URL("../data/raw/", import.meta.url);
const old: Week[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [], recent = await finishedWeeks(9);
// 새 규칙으로 세지 않은 주는 다시 받는다
const have = old.filter((w) => (driveWeek(w) && factsOf(w).gap) || !recent.includes(w.week));
const missing = recent.filter((w) => !have.some((h) => h.week === w)).reverse();
fs.mkdirSync(raw, { recursive: true });
for (const week of missing) {
  const q: Week["q"] = {};
  for (const slug of Object.keys(QUESTIONS)) {
    const got = await answers(slug, week);
    fs.writeFileSync(new URL(`${week}_${slug}.json`, raw), JSON.stringify(got)); // 대조용. 공개하지 않는다
    q[slug] = tally(got.map((a) => a.text));
    await new Promise((r) => setTimeout(r, 2200)); // 분당 30번 한도
  }
  have.push({ week, q }); console.log(week, total(have.at(-1)!, "answers"), total(have.at(-1)!, "sick"));
}
if (missing.length) fs.writeFileSync(file, JSON.stringify(have.sort((a, b) => a.week.localeCompare(b.week))) + "\n");
else console.log("새 측정 주가 없어요");
