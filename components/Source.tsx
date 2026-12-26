import { questionUrl, QUESTIONS } from "../lib/genrank";
import { day } from "../lib/week";
/** 숫자 바로 옆에 두는 GenRank 질문 링크 */
export default function Source({ week, slugs = Object.keys(QUESTIONS), stale }: { week: string; slugs?: string[]; stale?: boolean }) {
  return (
    <div className="source"><p>출처: GenRank.com {day(week)} 측정, 개수는 울렁이 직접 셌어요.{stale && " 지금은 새 답변을 받지 못해 저장해둔 주를 보여드려요."}</p>
      <ul>{slugs.map((s) => <li key={s}><a href={questionUrl(s)}>{QUESTIONS[s]}</a></li>)}</ul></div>
  );
}
