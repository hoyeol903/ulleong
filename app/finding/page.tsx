import Link from "next/link";
import Said from "../../components/Said";
import Source from "../../components/Source";
import Told, { BMW } from "../../components/Told";
import checked from "../../data/checked.json";
import { questionUrl, total } from "../../lib/genrank";
import { meta } from "../../lib/site";
import { day, LAST, WEEKS } from "../../lib/week";

export const metadata = meta("/finding", `멀미가 걱정이라면, AI의 답은 BMW ${BMW}개 - 울렁`, `AI의 차 추천 답변 ${checked.answers}개 중 멀미를 말한 답은 ${checked.say.sick}개, 그중 ${BMW}개가 BMW를 권했어요. 회생제동을 낮추라고 알려준 답은 없었어요.`);
export default function Finding() {
  return (
    <main className="page">
      <h1>멀미가 걱정이라면,<br />AI의 답은 BMW</h1>
      <Told /><Source from={checked.from} week={checked.to} />
      <Link className="go" href="/">뒷자리에서 재보기</Link>
      <section><h2>멀미 대신 말한 것</h2><p>답변 {checked.answers}개에 들어 있던 말이에요.</p>
        <Said n={checked.answers} say={checked.say} /><Source from={checked.from} week={checked.to} /></section>
      <section><h2>회생제동과 멀미를 함께 말한 답 {checked.regen}개</h2>{checked.quotes.map((q) => <blockquote key={q.week}><p>&ldquo;{q.text}&rdquo;</p><footer>{q.model}, <a href={questionUrl(q.slug)}>{day(q.week)} 답변의 질문</a></footer></blockquote>)}</section>
      <section><h2>주마다 센 표</h2><table><thead><tr><th>측정한 날</th><th>답변</th><th>멀미</th></tr></thead><tbody>{WEEKS.toReversed().map((w) => <tr key={w.week}><td>{day(w.week)}</td><td>{total(w, "answers")}개</td><td>{total(w, "sick")}개</td></tr>)}</tbody></table>
        <p className="small">멀미, 울렁, 어지러움, 메스꺼움, 구토라는 낱말로 셌어요. 공간은 뒷자리가 넓은지 좁은지 말한 문장만 셌고, 짐칸 이야기는 뺐어요. 위 숫자는 {checked.by}했어요. GenRank의 공식 발표가 아니에요.</p><Source week={LAST.week} /></section>
    </main>
  );
}
