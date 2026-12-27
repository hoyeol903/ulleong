import Link from "next/link";
import checked from "../data/checked.json";
import { questionUrl, QUESTIONS } from "../lib/genrank";
import { day } from "../lib/day";
const { told, say, space, backSick, lower } = checked;
export const BMW = told.filter((t) => t.car.startsWith("BMW")).length;
/** 멀미를 말한 답변을 문장 그대로 보여준다. 문장마다 AI가 권한 것과 GenRank 질문 링크가 붙는다 */
export default function Told({ more }: { more?: boolean }) {
  return (
    <>
      <p>9주 동안 받은 차 추천 답변 {checked.answers}개 중 멀미를 말한 답은 {say.sick}개예요. 그중 {BMW}개는 멀미가 덜한 차라며 BMW를 권했어요.</p>
      <ul className="told">{told.map((t) => <li key={t.week + t.slug}><p className="quote">&ldquo;{t.text[0]}<mark>{t.text[1]}</mark>{t.text[2]}&rdquo;</p>
        <p className="gave">권한 것 {t.car && <b>{t.car}</b>}{t.drive && <b>직접 시승</b>}</p><p className="from">{t.model}, {day(t.week)} <a href={questionUrl(t.slug)}>{QUESTIONS[t.slug]} 질문</a></p></li>)}</ul>
      <div className="hole"><span>&ldquo;회생제동을 낮춰보세요&rdquo;라고 알려준 답</span><b>{lower}개</b></div>
      <p>차를 바꾸지 않고 설정만 낮춰도 달라지는지, 뒷자리에서 직접 재볼 수 있어요. {more && <Link href="/finding">어떻게 셌는지 보기</Link>}</p>
      <p className="small">AI가 한 말을 옮긴 거예요. BMW가 실제로 멀미가 덜한지는 확인하지 않았어요.</p>
      <h3>AI에게 좋은 뒷자리는 넓은 뒷자리</h3><p>뒷자리를 말한 답 {say.back}개 중에서 셌어요.</p>
      <ul className="said two"><li><span>넓이, 공간</span><span className="bar" aria-hidden="true"><i style={{ width: `${(space / say.back) * 100}%` }} /></span><b>{space}개</b></li>
        <li className="blank"><span>멀미</span><span className="bar" aria-hidden="true"><i style={{ width: `${(backSick / say.back) * 100}%` }} /></span><b>{backSick}개</b></li></ul>
    </>
  );
}
