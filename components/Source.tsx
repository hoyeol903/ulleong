import { questionUrl, QUESTIONS, type Stale } from "../lib/genrank";
import { day } from "../lib/day";
const WHY: Record<Exclude<Stale, "">, string> = {
  slow: "GenRank 응답이 늦어서", limit: "오늘 받을 수 있는 횟수를 다 써서", empty: "새 답변이 아직 비어 있어서", fail: "GenRank에 연결하지 못해서",
};
/** 숫자 바로 아래에 두는 측정일과 GenRank 질문 링크. 새 답변을 못 받았으면 이유를 적는다 */
export default function Source({ week, from, slugs = Object.keys(QUESTIONS), stale }: { week: string; from?: string; slugs?: string[]; stale?: Stale }) {
  return (
    <div className="source"><p>출처: <a href="https://www.genrank.com">GenRank.com</a> {from && `${day(from)}부터 `}{day(week)} 측정. 개수는 울렁이 직접 셌어요.</p>
      {stale && <p className="alert" role="status">{WHY[stale]} 저장해둔 {day(week)} 답변을 보여드려요.</p>}
      <ul aria-label="AI에게 한 질문">{slugs.map((s) => <li key={s}><a href={questionUrl(s)}>{QUESTIONS[s]}</a></li>)}</ul></div>
  );
}
