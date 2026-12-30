import { questionUrl, QUESTIONS, type Stale } from "../lib/genrank";
import DataNotice from "./DataNotice";
import { day } from "../lib/day";
/** 숫자 바로 아래에 두는 측정일과 GenRank 질문 링크. 새 답변을 못 받았으면 이유를 적는다 */
export default function Source({ week, from, slugs = Object.keys(QUESTIONS), stale }: { week: string; from?: string; slugs?: string[]; stale?: Stale }) {
  const links = <ul aria-label="AI에게 한 질문">{slugs.map((s) => <li key={s}><a href={questionUrl(s)}>{QUESTIONS[s]}</a></li>)}</ul>;
  return (
    <div className="source"><p>출처: <a href="https://www.genrank.com">GenRank.com</a> {from && `${day(from)}부터 `}{day(week)} 측정. 개수는 울렁이 직접 셌어요.</p>
      <DataNotice stale={stale} week={week} />
      {slugs.length > 2 ? <details><summary>AI에게 한 질문 {slugs.length}개</summary>{links}</details> : links}</div>
  );
}
