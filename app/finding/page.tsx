import Link from "next/link";
import BackSeat from "../../components/BackSeat";
import Said from "../../components/Said";
import Source from "../../components/Source";
import Told, { BMW } from "../../components/Told";
import checked from "../../data/checked.json";
import { CARS } from "../../lib/cars";
import { questionUrl, total } from "../../lib/genrank";
import { meta } from "../../lib/site";
import { ev, family } from "../../lib/testdrive";
import { current, day, driveAll, LAST, WEEKS } from "../../lib/week";

export async function generateMetadata() {
  const { ev } = driveAll(await current());
  return meta("/finding", `시승하라는 AI 답 ${ev.n}개, 뒷자리도 말한 답 ${ev.look.back}개 - 울렁`, `전기차를 물었을 때 시승을 권한 AI 답변 ${ev.n}개 중 뒷자리도 말한 답은 ${ev.look.back}개였어요. AI의 차 추천 답변 ${checked.answers}개 중 멀미를 말한 답은 ${checked.say.sick}개, 그중 ${BMW}개가 BMW를 권했어요.`);
}
export const revalidate = 21600;
export default async function Finding() {
  const facts = await current(), drive = driveAll(facts), { gap, cars } = facts.all!;
  return (
    <main className="page">
      <h1>시승하라는 답 {drive.ev.n}개,<br />뒷자리도 말한 답 {drive.ev.look.back}개</h1>
      <BackSeat drive={drive} />
      <Link className="go" href="/">뒷자리에서 재보기</Link>
      <section><h2 className="sign">설명서에는 있고,<br />AI 답변에는 없는 것</h2><p>회생제동을 낮추는 법을 설명서에서 확인한 차는 {CARS.filter((c) => c.manual).length}종이에요. 그중 하나라도 나온 답 {gap.n}개에서, 회생제동을 낮추거나 패들을 당기라고 알려준 답은 {gap.lower}개였어요.</p>
        <table><thead><tr><th>설명서를 확인한 차</th><th>이름이 나온 답</th><th>알려준 답</th></tr></thead><tbody>{CARS.filter((c) => c.manual && cars[c.id]).sort((a, b) => cars[b.id].n - cars[a.id].n).map((c) => <tr key={c.id}><td><a className="tall" href={c.manual!.url}>{c.name} 설명서</a></td><td>{cars[c.id].n}개</td><td>{cars[c.id].lower}개</td></tr>)}</tbody></table>
        <p>가족이나 패밀리카를 말한 답 {gap.family}개 중 멀미도 말한 답은 {gap.sick}개예요.</p>
        <p className="small">한 답에 여러 차가 나오면 차마다 한 번씩 세서, 표를 더하면 {gap.n}개보다 많아요.</p><Source from={gap.from} week={gap.to} /></section>
      <section><h2 className="sign">멀미가 걱정이라면,<br />AI의 답은 BMW</h2><Told /><Source from={checked.from} week={checked.to} /></section>
      <section><h2>멀미 대신 말한 것</h2><p>답변 {checked.answers}개에 들어 있던 말이에요.</p>
        <Said n={checked.answers} say={checked.say} /><Source from={checked.from} week={checked.to} /></section>
      <section><h2>회생제동과 멀미를 함께 말한 답 {checked.regen}개</h2>{checked.quotes.map((q) => <blockquote key={q.week}><p>&ldquo;{q.text}&rdquo;</p><footer>{q.model}, <a href={questionUrl(q.slug)}>{day(q.week)} 답변의 질문</a></footer></blockquote>)}</section>
      <section><h2>주마다 센 표</h2><table><thead><tr><th>측정한 날</th><th>답변</th><th>멀미</th></tr></thead><tbody>{WEEKS.toReversed().map((w) => <tr key={w.week}><td>{day(w.week)}</td><td>{total(w, "answers")}개</td><td>{total(w, "sick")}개</td></tr>)}</tbody></table>
        <p className="small">멀미, 울렁, 어지러움, 메스꺼움, 구토라는 낱말로 셌어요. 공간은 뒷자리가 넓은지 좁은지 말한 문장만 셌고, 짐칸 이야기는 뺐어요. 시승은 새 답변을 받을 때마다 규칙으로 세요. 규칙은 {day(checked.from)}부터 {day(checked.to)}까지 시승이 나온 답 66개를 모두 읽고 맞췄어요. 타보라는 말이 아닌 6개를 뺀 60개는 전기차 {ev.all.length}개, 가족용 SUV {family.all.length}개였고, 전기차 답 가운데 {ev.space.length}개는 시승과 따로 뒷자리 넓이를 확인하라고 했어요. 위 숫자는 {checked.by}했어요. GenRank의 공식 발표가 아니에요.</p><Source week={LAST.week} /></section>
    </main>
  );
}
