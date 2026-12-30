import { questionUrl, QUESTIONS, type Stale } from "../lib/genrank";
import DataNotice from "./DataNotice";
import { day } from "../lib/day";
/** 숫자나 그림이 나오는 자리마다 바로 아래에 둔다. 측정일과, 그 숫자가 나온 GenRank 질문 페이지 링크를 접지 않고 모두 보여준다. 새 답변을 못 받았으면 이유를 적는다 */
export default function Source({ week, from, slugs = Object.keys(QUESTIONS), stale }: { week: string; from?: string; slugs?: string[]; stale?: Stale }) {
  return (
    <div className="source"><p>출처: <a href="https://www.genrank.com">GenRank.com</a> {from && `${day(from)}부터 `}{day(week)} 측정. 개수는 울렁이 직접 셌어요.</p>
      <DataNotice stale={stale} week={week} />
      <p>이 숫자가 나온 질문</p>
      <ul>{slugs.map((s) => <li key={s}><a href={questionUrl(s)}>{QUESTIONS[s]}</a></li>)}</ul></div>
  );
}
