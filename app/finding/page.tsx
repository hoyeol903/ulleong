import Link from "next/link";
import Source from "../../components/Source";
import checked from "../../data/checked.json";
import { questionUrl, total } from "../../lib/genrank";
import { meta } from "../../lib/site";
import { day, LAST, WEEKS } from "../../lib/week";

export const metadata = meta("/finding", `AI 차 추천 답변 ${checked.answers}개 중 멀미를 말한 답은 ${checked.sick}개 - 울렁`, "회생제동 때문에 멀미가 날 수 있다고 한 답은 2개, 회생제동을 낮추라고 알려준 답은 없었어요. 주마다 센 표를 볼 수 있어요.");
export default function Finding() {
  return (
    <main className="page">
      <h1>멀미를 말한 답은<br />{checked.answers}개 중 {checked.sick}개</h1>
      <p>{day(checked.from)}부터 {day(checked.to)}까지 AI에게 전기차와 가족용 SUV를 물은 답변이에요.</p>
      <dl className="count"><dt>AI의 차 추천 답변</dt><dd>{checked.answers}개</dd><dt>멀미를 말한 답</dt><dd>{checked.sick}개</dd><dt>회생제동 때문에 멀미가 날 수 있다고 한 답</dt><dd>{checked.regen}개</dd><dt>회생제동을 낮추라고 알려준 답</dt><dd>{checked.lower}개</dd></dl>
      <p>시승해보라고는 해도, 울렁일 때 무엇을 바꿔야 하는지는 알려주지 않았어요. 그래서 뒷자리에서 직접 재보는 도구를 만들었어요.</p>
      <Link className="go" href="/">뒷자리에서 재보기</Link>
      <section><h2>회생제동과 멀미를 함께 말한 답 {checked.regen}개</h2>{checked.quotes.map((q) => <blockquote key={q.week}><p>&ldquo;{q.text}&rdquo;</p><footer>{q.model}, <a href={questionUrl(q.slug)}>{day(q.week)} 답변의 질문</a></footer></blockquote>)}</section>
      <section><h2>주마다 센 표</h2><table><thead><tr><th>측정한 날</th><th>답변</th><th>멀미</th></tr></thead><tbody>{WEEKS.toReversed().map((w) => <tr key={w.week}><td>{day(w.week)}</td><td>{total(w, "answers")}개</td><td>{total(w, "sick")}개</td></tr>)}</tbody></table>
        <p className="small">멀미, 울렁, 어지러움, 메스꺼움, 구토라는 낱말로 셌어요. 위 숫자는 {checked.by}했어요. GenRank의 공식 발표가 아니에요.</p><Source week={LAST.week} /></section>
    </main>
  );
}
